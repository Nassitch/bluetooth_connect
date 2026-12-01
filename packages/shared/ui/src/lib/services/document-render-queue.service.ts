import { DOCUMENT, Injectable, inject } from '@angular/core';
import { PageRenderState, PaintJob, RenderablePage } from '../models/document-render.type';
import {
  DOCUMENT_PAGE_PRELOAD_MARGIN,
  DOCUMENT_TEXT_LAYER_IDLE_TIMEOUT_MS,
} from '../constants/document-viewer.constant';
import { reportPdfjsFailure } from '../utils/pdfjs.util';
import { runWhenIdle } from '../utils/idle.util';

@Injectable()
export class DocumentRenderQueue {
  private readonly document: Document = inject<Document>(DOCUMENT);

  private readonly states: Map<RenderablePage, PageRenderState> = new Map<
    RenderablePage,
    PageRenderState
  >();
  private readonly pagesByElement: Map<Element, RenderablePage> = new Map<
    Element,
    RenderablePage
  >();

  private nearObserver: IntersectionObserver | null = null;
  private screenObserver: IntersectionObserver | null = null;
  private cacheBudget: number = 0;
  private running: { page: RenderablePage; job: PaintJob } | null = null;
  private cancelIdleWork: (() => void) | null = null;
  private usage: number = 0;

  public attach(root: HTMLElement, cacheBudget: number): void {
    this.detach();
    this.cacheBudget = cacheBudget;
    this.nearObserver = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]): void => this._onNearChange(entries),
      { root, rootMargin: DOCUMENT_PAGE_PRELOAD_MARGIN }
    );
    this.screenObserver = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]): void => this._onScreenChange(entries),
      { root }
    );
    this.states.forEach((_state: PageRenderState, page: RenderablePage): void =>
      this._observe(page)
    );
  }

  public detach(): void {
    this.nearObserver?.disconnect();
    this.screenObserver?.disconnect();
    this.nearObserver = null;
    this.screenObserver = null;
    this.running?.job.cancel();
    this._stopIdleWork();
  }

  public register(page: RenderablePage): void {
    this.states.set(page, {
      near: false,
      onScreen: false,
      painted: false,
      dirty: false,
      hasTextLayer: false,
      lastUsed: 0,
    });
    this.pagesByElement.set(page.element, page);
    this._observe(page);
  }

  public unregister(page: RenderablePage): void {
    if (this.running?.page === page) {
      this.running.job.cancel();
    }
    this.nearObserver?.unobserve(page.element);
    this.screenObserver?.unobserve(page.element);
    this.pagesByElement.delete(page.element);
    this.states.delete(page);
  }

  public invalidate(page: RenderablePage): void {
    const state: PageRenderState | undefined = this.states.get(page);
    if (!state) {
      return;
    }

    state.dirty = true;
    this._pump();
  }

  private _observe(page: RenderablePage): void {
    this.nearObserver?.observe(page.element);
    this.screenObserver?.observe(page.element);
  }

  private _onNearChange(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      const page: RenderablePage | undefined = this.pagesByElement.get(entry.target);
      const state: PageRenderState | undefined = page && this.states.get(page);
      if (!page || !state) {
        continue;
      }

      state.near = entry.isIntersecting;
      if (state.near) {
        state.lastUsed = ++this.usage;
        continue;
      }

      if (this.running?.page === page) {
        this.running.job.cancel();
      }
      if (state.hasTextLayer) {
        page.dropTextLayer();
        state.hasTextLayer = false;
      }
    }

    this._evict();
    this._pump();
  }

  private _onScreenChange(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      const page: RenderablePage | undefined = this.pagesByElement.get(entry.target);
      const state: PageRenderState | undefined = page && this.states.get(page);
      if (state) {
        state.onScreen = entry.isIntersecting;
      }
    }

    this._pump();
  }

  private _pump(): void {
    if (this.running) {
      return;
    }

    const next: [RenderablePage, PageRenderState] | null = this._nextToPaint();
    if (!next) {
      this._scheduleTextLayer();
      return;
    }

    this._stopIdleWork();
    const [page, state]: [RenderablePage, PageRenderState] = next;
    const job: PaintJob = page.paint();
    this.running = { page, job };
    job.promise
      .then((): void => {
        state.painted = true;
        state.dirty = false;
        state.lastUsed = ++this.usage;
        this._evict();
      }, reportPdfjsFailure)
      .finally((): void => {
        this.running = null;
        this._pump();
      });
  }

  private _nextToPaint(): [RenderablePage, PageRenderState] | null {
    const all: [RenderablePage, PageRenderState][] = Array.from(this.states);
    const candidates: [RenderablePage, PageRenderState][] = all.filter(
      ([, state]: [RenderablePage, PageRenderState]): boolean =>
        state.near && (!state.painted || state.dirty)
    );
    if (candidates.length === 0) {
      return null;
    }

    const onScreenOrders: number[] = all
      .filter(([, state]: [RenderablePage, PageRenderState]): boolean => state.onScreen)
      .map(([page]: [RenderablePage, PageRenderState]): number => page.order());
    const first: number = Math.min(...onScreenOrders);
    const last: number = Math.max(...onScreenOrders);

    const rank = ([page, state]: [RenderablePage, PageRenderState]): [number, number] => {
      const order: number = page.order();
      if (state.onScreen || onScreenOrders.length === 0) {
        return [0, order];
      }
      return order > last ? [1, order - last] : [2, first - order];
    };

    return candidates.reduce(
      (
        best: [RenderablePage, PageRenderState],
        candidate: [RenderablePage, PageRenderState]
      ): [RenderablePage, PageRenderState] => {
        const [bestGroup, bestDistance]: [number, number] = rank(best);
        const [group, distance]: [number, number] = rank(candidate);
        return group < bestGroup || (group === bestGroup && distance < bestDistance)
          ? candidate
          : best;
      }
    );
  }

  private _evict(): void {
    let total: number = 0;
    this.states.forEach((state: PageRenderState, page: RenderablePage): void => {
      if (state.painted) {
        total += page.bitmapPixels();
      }
    });
    if (total <= this.cacheBudget) {
      return;
    }

    const evictable: [RenderablePage, PageRenderState][] = Array.from(this.states)
      .filter(
        ([, state]: [RenderablePage, PageRenderState]): boolean => state.painted && !state.near
      )
      .sort(
        (
          [, left]: [RenderablePage, PageRenderState],
          [, right]: [RenderablePage, PageRenderState]
        ): number => left.lastUsed - right.lastUsed
      );

    for (const [page, state] of evictable) {
      if (total <= this.cacheBudget) {
        return;
      }
      total -= page.bitmapPixels();
      page.release();
      state.painted = false;
    }
  }

  private _scheduleTextLayer(): void {
    const view: Window | null = this.document.defaultView;
    if (this.cancelIdleWork || this.running || !view) {
      return;
    }

    const target: [RenderablePage, PageRenderState] | undefined = Array.from(this.states)
      .filter(
        ([, state]: [RenderablePage, PageRenderState]): boolean =>
          state.onScreen && state.painted && !state.dirty && !state.hasTextLayer
      )
      .sort(
        (
          [left]: [RenderablePage, PageRenderState],
          [right]: [RenderablePage, PageRenderState]
        ): number => left.order() - right.order()
      )[0];
    if (!target) {
      return;
    }

    const [page, state]: [RenderablePage, PageRenderState] = target;
    this.cancelIdleWork = runWhenIdle(
      view,
      (): void => {
        this.cancelIdleWork = null;
        if (!this.running && this.states.has(page) && state.onScreen && !state.hasTextLayer) {
          state.hasTextLayer = true;
          page.buildTextLayer();
        }
        this._pump();
      },
      DOCUMENT_TEXT_LAYER_IDLE_TIMEOUT_MS
    );
  }

  private _stopIdleWork(): void {
    this.cancelIdleWork?.();
    this.cancelIdleWork = null;
  }
}
