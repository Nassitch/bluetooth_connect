import {
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  EffectCleanupRegisterFn,
  ElementRef,
  inject,
  input,
  InputSignal,
  Signal,
  viewChild,
  TemplateRef,
} from '@angular/core';
import { PageViewport, PDFPageProxy, RenderTask, TextLayer } from '../../models/pdfjs.type';
import { PaintJob, RenderablePage } from '../../models/document-render.type';
import { DOCUMENT_PAGE_RENDER_DELAY_MS } from '../../constants/document-viewer.constant';
import { reportPdfjsFailure } from '../../utils/pdfjs.util';
import { canvasPixelBudget, canvasPixelRatio } from '../../utils/document-viewer.util';
import { PdfjsService } from '../../services/pdfjs.service';
import { DocumentRenderQueue } from '../../services/document-render-queue.service';
import { DocumentPageOverlayContext } from '../../models/document-viewer-extension.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'ui-document-page',
  imports: [NgTemplateOutlet],
  templateUrl: './document-page.component.html',
  styleUrl: './document-page.component.css',
  host: {
    class: 'relative block shrink-0 bg-white shadow-md',
    '[style.width.px]': 'viewport().width',
    '[style.height.px]': 'viewport().height',
    '[style.--scale-factor]': 'viewport().scale',
    '[style.--user-unit]': 'viewport().userUnit',
  },
})
export class DocumentPageComponent implements RenderablePage {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly pdfjsService: PdfjsService = inject<PdfjsService>(PdfjsService);
  private readonly renderQueue: DocumentRenderQueue =
    inject<DocumentRenderQueue>(DocumentRenderQueue);

  public readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  public readonly page: InputSignal<PDFPageProxy> = input.required<PDFPageProxy>();
  public readonly fitWidth: InputSignal<number> = input.required<number>();
  public readonly zoom: InputSignal<number> = input.required<number>();
  public readonly overlay: InputSignal<TemplateRef<DocumentPageOverlayContext> | null> =
    input<TemplateRef<DocumentPageOverlayContext> | null>(null);

  private readonly canvas: Signal<ElementRef<HTMLCanvasElement>> =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly textLayer: Signal<ElementRef<HTMLElement>> =
    viewChild.required<ElementRef<HTMLElement>>('textLayer');

  private readonly pixelBudget: number = canvasPixelBudget(this.document.defaultView);
  private renderedTextLayer: TextLayer | null = null;
  private textLayerController: AbortController | null = null;
  private isSized: boolean = false;

  private readonly naturalViewport: Signal<PageViewport> = computed((): PageViewport =>
    this.page().getViewport({ scale: 1 })
  );

  private readonly naturalWidth: Signal<number> = computed(
    (): number => this.naturalViewport().width
  );

  protected readonly aspectRatio: Signal<number> = computed(
    (): number => this.naturalViewport().height / this.naturalViewport().width
  );

  protected readonly viewport: Signal<PageViewport> = computed((): PageViewport =>
    this.page().getViewport({ scale: (this.fitWidth() / this.naturalWidth()) * this.zoom() })
  );

  protected readonly label: Signal<string> = computed(
    (): string => this.labels.viewer.pageLabel(this.page().pageNumber)
  );

  constructor() {
    this.renderQueue.register(this);
    inject(DestroyRef).onDestroy((): void => {
      this.renderQueue.unregister(this);
      this.dropTextLayer();
    });

    effect((onCleanup: EffectCleanupRegisterFn): void => {
      const viewport: PageViewport = this.viewport();
      if (!this.isSized) {
        this.isSized = true;
        return;
      }

      const timer: ReturnType<typeof setTimeout> = setTimeout((): void => {
        this.renderedTextLayer?.update({ viewport });
        this.renderQueue.invalidate(this);
      }, DOCUMENT_PAGE_RENDER_DELAY_MS);
      onCleanup((): void => clearTimeout(timer));
    });
  }

  public order(): number {
    return this.page().pageNumber;
  }

  public paint(): PaintJob {
    const viewport: PageViewport = this.viewport();
    const canvas: HTMLCanvasElement = this.canvas().nativeElement;
    const ratio: number = canvasPixelRatio(
      this.document.defaultView?.devicePixelRatio ?? 1,
      viewport.width,
      viewport.height,
      this.pixelBudget
    );
    const buffer: HTMLCanvasElement = this.document.createElement('canvas');
    buffer.width = Math.floor(viewport.width * ratio);
    buffer.height = Math.floor(viewport.height * ratio);

    const task: RenderTask = this.page().render({
      canvas: buffer,
      viewport,
      transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
    });

    return {
      promise: task.promise
        .then((): void => this._present(canvas, buffer))
        .finally((): void => this._clear(buffer)),
      cancel: (): void => task.cancel(),
    };
  }

  public release(): void {
    this._clear(this.canvas().nativeElement);
  }

  public bitmapPixels(): number {
    const { width, height }: HTMLCanvasElement = this.canvas().nativeElement;
    return width * height;
  }

  public buildTextLayer(): void {
    this.dropTextLayer();
    const controller: AbortController = new AbortController();
    this.textLayerController = controller;
    this.pdfjsService
      .renderTextLayer(
        this.page(),
        this.textLayer().nativeElement,
        this.viewport(),
        controller.signal
      )
      .then((layer: TextLayer | null): void => {
        if (layer && !controller.signal.aborted) {
          layer.update({ viewport: this.viewport() });
          this.renderedTextLayer = layer;
        }
      })
      .catch(reportPdfjsFailure);
  }

  public dropTextLayer(): void {
    this.textLayerController?.abort();
    this.textLayerController = null;
    this.renderedTextLayer = null;
    this.textLayer().nativeElement.replaceChildren();
  }

  private _present(canvas: HTMLCanvasElement, buffer: HTMLCanvasElement): void {
    canvas.width = buffer.width;
    canvas.height = buffer.height;
    canvas.getContext('2d')?.drawImage(buffer, 0, 0);
  }

  private _clear(canvas: HTMLCanvasElement): void {
    canvas.width = 0;
    canvas.height = 0;
  }
}
