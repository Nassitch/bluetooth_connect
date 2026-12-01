import {
  afterRenderEffect,
  Component,
  computed,
  DOCUMENT,
  effect,
  EffectCleanupRegisterFn,
  ElementRef,
  EffectRef,
  inject,
  input,
  InputSignal,
  resource,
  ResourceLoaderParams,
  ResourceRef,
  Signal,
  signal,
  untracked,
  viewChild,
  viewChildren,
  WritableSignal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { ButtonComponent } from '../button/button.component';
import { DialogComponent } from '../dialog/dialog.component';
import { SpinnerComponent } from '../spinner/spinner.component';
import { ToastService } from '../../services/toast.service';
import { DocumentPageComponent } from '../document-page/document-page.component';
import { PdfjsService } from '../../services/pdfjs.service';
import { DocumentRenderQueue } from '../../services/document-render-queue.service';
import { PdfPrintService } from '../../services/pdf-print.service';
import { FileBlobLoader, PdfDocumentView } from '../../models/document-viewer.type';
import { DocumentViewerExtension } from '../../models/document-viewer-extension.interface';
import { PDFDocumentProxy, PDFPageProxy } from '../../models/pdfjs.type';
import { PdfPrintProgress } from '../../models/pdf-print.type';
import { resourceValue } from '../../utils/resource.util';
import { downloadBlob } from '../../utils/download-blob.util';
import {
  canvasCacheBudget,
  isScrolledToEnd,
  pageIndexAtLine,
} from '../../utils/document-viewer.util';
import {
  DOCUMENT_VIEWER_DEFAULT_ZOOM_INDEX,
  DOCUMENT_VIEWER_PERCENT_SCALE,
  DOCUMENT_VIEWER_SELECTING_CLASS,
  DOCUMENT_VIEWER_ZOOM_LEVELS,
} from '../../constants/document-viewer.constant';

@Component({
  selector: 'ui-document-viewer',
  imports: [
    DialogComponent,
    ButtonComponent,
    SpinnerComponent,
    DocumentPageComponent,
    NgTemplateOutlet,
  ],
  templateUrl: './document-viewer.component.html',
  styleUrl: './document-viewer.component.css',
  providers: [DocumentRenderQueue],
})
export class DocumentViewerComponent {
  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly pdfjsService: PdfjsService = inject<PdfjsService>(PdfjsService);
  private readonly renderQueue: DocumentRenderQueue =
    inject<DocumentRenderQueue>(DocumentRenderQueue);
  private readonly pdfPrintService: PdfPrintService = inject<PdfPrintService>(PdfPrintService);
  private readonly toast: ToastService = inject<ToastService>(ToastService);
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public readonly filename: InputSignal<string> = input.required<string>();
  public readonly loader: InputSignal<FileBlobLoader | null> = input<FileBlobLoader | null>(null);
  public readonly extension: InputSignal<DocumentViewerExtension | null> =
    input<DocumentViewerExtension | null>(null);

  private readonly dialog: Signal<DialogComponent> = viewChild.required<DialogComponent>('dialog');
  private readonly scroller: Signal<ElementRef<HTMLElement> | undefined> =
    viewChild<ElementRef<HTMLElement>>('scroller');
  private readonly pageElements: Signal<readonly ElementRef<HTMLElement>[]> = viewChildren<
    DocumentPageComponent,
    ElementRef<HTMLElement>
  >(DocumentPageComponent, { read: ElementRef });

  private readonly isRequested: WritableSignal<boolean> = signal<boolean>(false);
  private readonly zoomIndex: WritableSignal<number> = signal<number>(
    DOCUMENT_VIEWER_DEFAULT_ZOOM_INDEX
  );
  private readonly availableWidth: WritableSignal<number> = signal<number>(0);
  private readonly currentPageIndex: WritableSignal<number> = signal<number>(0);
  private readonly printProgress: WritableSignal<PdfPrintProgress | null> =
    signal<PdfPrintProgress | null>(null);
  protected readonly isPrinting: WritableSignal<boolean> = signal<boolean>(false);

  private readonly documentResource: ResourceRef<PdfDocumentView | undefined> = resource<
    PdfDocumentView,
    FileBlobLoader | undefined
  >({
    params: (): FileBlobLoader | undefined =>
      this.isRequested() ? (this.loader() ?? undefined) : undefined,
    loader: async ({
      params,
      abortSignal,
    }: ResourceLoaderParams<FileBlobLoader | undefined>): Promise<PdfDocumentView> => {
      const blob: Blob = await firstValueFrom((params as FileBlobLoader)());
      return this.pdfjsService.openDocument(blob, abortSignal);
    },
  });

  protected readonly view: Signal<PdfDocumentView | undefined> = resourceValue(
    this.documentResource,
    undefined
  );

  private readonly pagesResource: ResourceRef<PDFPageProxy[] | undefined> = resource<
    PDFPageProxy[],
    PDFDocumentProxy | undefined
  >({
    params: (): PDFDocumentProxy | undefined => this.view()?.document,
    loader: ({
      params,
    }: ResourceLoaderParams<PDFDocumentProxy | undefined>): Promise<PDFPageProxy[]> =>
      this.pdfjsService.loadPages(params as PDFDocumentProxy),
  });

  private readonly loadedPages: Signal<PDFPageProxy[] | undefined> = resourceValue(
    this.pagesResource,
    undefined
  );

  protected readonly pages: Signal<PDFPageProxy[]> = computed((): PDFPageProxy[] => {
    const view: PdfDocumentView | undefined = this.view();
    if (!view) {
      return [];
    }

    return this.loadedPages() ?? [view.firstPage];
  });

  protected readonly hasFailed: Signal<boolean> = computed(
    (): boolean =>
      this.documentResource.status() === 'error' || this.pagesResource.status() === 'error'
  );

  protected readonly zoomLabel: Signal<string> = computed(
    (): string =>
      `${Math.round(DOCUMENT_VIEWER_ZOOM_LEVELS[this.zoomIndex()] * DOCUMENT_VIEWER_PERCENT_SCALE)} %`
  );

  protected readonly pageIndicator: Signal<string | null> = computed((): string | null => {
    const view: PdfDocumentView | undefined = this.view();
    return view ? `${this.currentPageIndex() + 1} / ${view.document.numPages}` : null;
  });

  protected readonly canZoomIn: Signal<boolean> = computed(
    (): boolean => !!this.view() && this.zoomIndex() < DOCUMENT_VIEWER_ZOOM_LEVELS.length - 1
  );

  protected readonly canZoomOut: Signal<boolean> = computed(
    (): boolean => !!this.view() && this.zoomIndex() > 0
  );

  protected readonly fitWidth: Signal<number> = this.availableWidth.asReadonly();

  protected readonly zoom: Signal<number> = computed(
    (): number => DOCUMENT_VIEWER_ZOOM_LEVELS[this.zoomIndex()]
  );

  protected readonly printLabel: Signal<string> = computed((): string => {
    const progress: PdfPrintProgress | null = this.printProgress();
    return progress
      ? this.labels.viewer.printPreparing(progress.done, progress.total)
      : this.labels.viewer.print;
  });

  private readonly documentCleanupEffect: EffectRef = effect(
    (onCleanup: EffectCleanupRegisterFn): void => {
      const view: PdfDocumentView | undefined = this.view();
      if (view) {
        onCleanup((): void => void view.document.loadingTask.destroy());
      }
    }
  );

  private readonly resizeEffect: EffectRef = effect((onCleanup: EffectCleanupRegisterFn): void => {
    const scroller: HTMLElement | undefined = this.scroller()?.nativeElement;
    if (!scroller) {
      return;
    }

    const observer: ResizeObserver = new ResizeObserver(([entry]: ResizeObserverEntry[]): void =>
      this.availableWidth.set(entry.contentRect.width)
    );
    observer.observe(scroller);
    onCleanup((): void => observer.disconnect());
  });

  private readonly currentPageEffect: EffectRef = afterRenderEffect((): void => {
    this.zoom();
    this.fitWidth();
    this.pageElements();
    this._syncCurrentPage();
  });

  private readonly renderQueueEffect: EffectRef = effect(
    (onCleanup: EffectCleanupRegisterFn): void => {
      const scroller: HTMLElement | undefined = this.scroller()?.nativeElement;
      if (!scroller || !this.isRequested()) {
        return;
      }

      this.renderQueue.attach(scroller, canvasCacheBudget(this.document.defaultView));
      onCleanup((): void => this.renderQueue.detach());
    }
  );

  private readonly scrollerListenersEffect: EffectRef = effect(
    (onCleanup: EffectCleanupRegisterFn): void => {
      const scroller: HTMLElement | undefined = this.scroller()?.nativeElement;
      const view: Window | null = this.document.defaultView;
      if (!scroller || !view || !this.isRequested()) {
        return;
      }

      const controller: AbortController = new AbortController();
      const passive: AddEventListenerOptions = { passive: true, signal: controller.signal };
      let frame: number | null = null;

      const stopSelecting = (): void => scroller.classList.remove(DOCUMENT_VIEWER_SELECTING_CLASS);

      scroller.addEventListener(
        'scroll',
        (): void => {
          frame ??= view.requestAnimationFrame((): void => {
            frame = null;
            this._syncCurrentPage();
          });
        },
        passive
      );
      scroller.addEventListener(
        'pointerdown',
        (): void => scroller.classList.add(DOCUMENT_VIEWER_SELECTING_CLASS),
        passive
      );
      this.document.addEventListener('pointerup', stopSelecting, passive);
      view.addEventListener('blur', stopSelecting, passive);

      onCleanup((): void => {
        controller.abort();
        if (frame !== null) {
          view.cancelAnimationFrame(frame);
        }
      });
    }
  );

  public open(): void {
    this.zoomIndex.set(DOCUMENT_VIEWER_DEFAULT_ZOOM_INDEX);
    this.currentPageIndex.set(0);
    this.isRequested.set(true);
    this.dialog().show();
    this.extension()?.opened();
  }

  protected onClosed(): void {
    this.isRequested.set(false);
    this.extension()?.closed();
  }

  private _syncCurrentPage(): void {
    const scroller: HTMLElement | undefined = this.scroller()?.nativeElement;
    if (!scroller) {
      return;
    }

    const pages: HTMLElement[] = this.pageElements().map(
      (page: ElementRef<HTMLElement>): HTMLElement => page.nativeElement
    );
    if (isScrolledToEnd(scroller)) {
      this.currentPageIndex.set(Math.max(pages.length - 1, 0));
      return;
    }

    const { top, height }: DOMRect = scroller.getBoundingClientRect();
    this.currentPageIndex.set(pageIndexAtLine(pages, top + height / 2));
  }

  protected zoomIn(): void {
    if (this.canZoomIn()) {
      this.zoomIndex.update((index: number): number => index + 1);
    }
  }

  protected zoomOut(): void {
    if (this.canZoomOut()) {
      this.zoomIndex.update((index: number): number => index - 1);
    }
  }

  protected async print(): Promise<void> {
    const view: PdfDocumentView | undefined = this.view();
    if (!view || this.isPrinting()) {
      return;
    }

    this.isPrinting.set(true);
    try {
      await this.pdfPrintService.print(view.document, (progress: PdfPrintProgress): void =>
        this.printProgress.set(progress)
      );
    } catch (error: unknown) {
      console.error(error);
      this.toast.error(this.labels.viewer.printError);
    } finally {
      this.isPrinting.set(false);
      this.printProgress.set(null);
    }
  }

  protected download(): void {
    const view: PdfDocumentView | undefined = this.view();
    if (view) {
      downloadBlob(view.blob, this.filename());
    }
  }
}
