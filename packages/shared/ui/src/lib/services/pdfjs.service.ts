import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  PDFJS_CMAP_DIR,
  PDFJS_DOCUMENT_ABORTED_ERROR,
  PDFJS_ICC_DIR,
  PDFJS_LIBRARY_FILE,
  PDFJS_LIBRARY_TIMEOUT_ERROR,
  PDFJS_LIBRARY_TIMEOUT_MS,
  PDFJS_STANDARD_FONT_DIR,
  PDFJS_TEXT_LAYER_END_CLASS,
  PDFJS_UNAVAILABLE_ERROR,
  PDFJS_WASM_DIR,
  PDFJS_WORKER_FILE,
} from '../constants/pdfjs.constants';
import { UiConfig } from '../config/ui-config.interface';
import { UI_CONFIG } from '../config/ui-config.token';
import {
  PageViewport,
  PdfjsModule,
  PDFDocumentProxy,
  PDFPageProxy,
  PDFWorker,
  TextLayer,
} from '../models/pdfjs.type';
import { PdfDocumentView } from '../models/document-viewer.type';
import { withTimeout } from '../utils/promise.util';
import { resolveAssetUrl } from '../utils/asset-url.util';

@Injectable({
  providedIn: 'root',
})
export class PdfjsService {
  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly config: UiConfig = inject<UiConfig>(UI_CONFIG);
  private library: Promise<PdfjsModule> | null = null;
  private worker: PDFWorker | null = null;

  public loadLibrary(): Promise<PdfjsModule> {
    if (!this.isBrowser) return Promise.reject(new Error(PDFJS_UNAVAILABLE_ERROR));

    this.library ??= withTimeout(
      this._importLibrary(),
      PDFJS_LIBRARY_TIMEOUT_MS,
      PDFJS_LIBRARY_TIMEOUT_ERROR
    ).catch((error: unknown): never => {
      this.library = null;
      throw error;
    });

    return this.library;
  }

  public async openDocument(blob: Blob, abortSignal: AbortSignal): Promise<PdfDocumentView> {
    const [pdfjs, data]: [PdfjsModule, ArrayBuffer] = await Promise.all([
      this.loadLibrary(),
      blob.arrayBuffer(),
    ]);

    const pdf: PDFDocumentProxy = await pdfjs.getDocument({
      data: new Uint8Array(data),
      worker: this._sharedWorker(pdfjs),
      cMapUrl: this._assetUrl(PDFJS_CMAP_DIR),
      cMapPacked: true,
      standardFontDataUrl: this._assetUrl(PDFJS_STANDARD_FONT_DIR),
      wasmUrl: this._assetUrl(PDFJS_WASM_DIR),
      iccUrl: this._assetUrl(PDFJS_ICC_DIR),
    }).promise;

    try {
      const firstPage: PDFPageProxy = await pdf.getPage(1);
      if (abortSignal.aborted) {
        throw new Error(PDFJS_DOCUMENT_ABORTED_ERROR);
      }

      return { blob, document: pdf, firstPage };
    } catch (error: unknown) {
      void pdf.loadingTask.destroy();
      throw error;
    }
  }

  public loadPages(pdf: PDFDocumentProxy): Promise<PDFPageProxy[]> {
    return Promise.all(
      Array.from({ length: pdf.numPages }, (_page: unknown, index: number): Promise<PDFPageProxy> =>
        pdf.getPage(index + 1)
      )
    );
  }

  public async renderTextLayer(
    page: PDFPageProxy,
    container: HTMLElement,
    viewport: PageViewport,
    abortSignal: AbortSignal
  ): Promise<TextLayer | null> {
    const pdfjs: PdfjsModule = await this.loadLibrary();
    if (abortSignal.aborted) {
      return null;
    }

    const textLayer: TextLayer = new pdfjs.TextLayer({
      textContentSource: page.streamTextContent(),
      container,
      viewport,
    });
    abortSignal.addEventListener('abort', (): void => textLayer.cancel(), { once: true });
    await textLayer.render();

    const end: HTMLDivElement = this.document.createElement('div');
    end.className = PDFJS_TEXT_LAYER_END_CLASS;
    container.append(end);

    return textLayer;
  }

  private async _importLibrary(): Promise<PdfjsModule> {
    const pdfjs: PdfjsModule = await import(
      /* @vite-ignore */
      this._assetUrl(PDFJS_LIBRARY_FILE)
    );
    pdfjs.GlobalWorkerOptions.workerSrc = this._assetUrl(PDFJS_WORKER_FILE);

    return pdfjs;
  }

  private _assetUrl(path: string): string {
    return resolveAssetUrl(this.document, `${this.config.pdfjsBaseUrl}${path}`);
  }

  private _sharedWorker(pdfjs: PdfjsModule): PDFWorker {
    if (!this.worker || this.worker.destroyed) {
      this.worker = pdfjs.PDFWorker.create({});
    }

    return this.worker;
  }
}
