import { DOCUMENT, Injectable, inject } from '@angular/core';
import { PageViewport, PDFDocumentProxy, PDFPageProxy } from '../models/pdfjs.type';
import { PdfPrintProgressListener } from '../models/pdf-print.type';
import {
  PDF_PRINT_CANVAS_ERROR,
  PDF_PRINT_CONTAINER_CLASS,
  PDF_PRINT_HIDDEN_CLASS,
  PDF_PRINT_IMAGE_ERROR,
  PDF_PRINT_IMAGE_TYPE,
  PDF_PRINT_PAGE_CLASS,
  PDF_PRINT_SCALE,
} from '../constants/pdf-print.constant';

@Injectable({
  providedIn: 'root',
})
export class PdfPrintService {
  private readonly document: Document = inject<Document>(DOCUMENT);

  public async print(pdf: PDFDocumentProxy, onProgress: PdfPrintProgressListener): Promise<void> {
    const total: number = pdf.numPages;
    const canvas: HTMLCanvasElement = this.document.createElement('canvas');
    const images: HTMLImageElement[] = [];
    let firstPage: PageViewport | null = null;

    try {
      for (let pageNumber: number = 1; pageNumber <= total; pageNumber++) {
        const page: PDFPageProxy = await pdf.getPage(pageNumber);
        firstPage ??= page.getViewport({ scale: 1 });
        images.push(await this._renderPage(page, canvas));
        onProgress({ done: pageNumber, total });
      }
      await Promise.all(
        images.map((image: HTMLImageElement): Promise<void> => this._loaded(image))
      );
    } catch (error: unknown) {
      this._revoke(images);
      throw error;
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }

    if (firstPage) {
      this._open(images, firstPage);
    }
  }

  private async _renderPage(
    page: PDFPageProxy,
    canvas: HTMLCanvasElement
  ): Promise<HTMLImageElement> {
    const viewport: PageViewport = page.getViewport({ scale: PDF_PRINT_SCALE });
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    await page.render({ canvas, viewport, intent: 'print' }).promise;
    const blob: Blob = await this._toBlob(canvas);
    const image: HTMLImageElement = this.document.createElement('img');
    image.className = PDF_PRINT_PAGE_CLASS;
    image.src = URL.createObjectURL(blob);
    return image;
  }

  private _toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
    return new Promise<Blob>((resolve, reject): void =>
      canvas.toBlob((blob: Blob | null): void => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error(PDF_PRINT_CANVAS_ERROR));
      }, PDF_PRINT_IMAGE_TYPE)
    );
  }

  private _loaded(image: HTMLImageElement): Promise<void> {
    if (image.complete && image.naturalWidth > 0) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve, reject): void => {
      image.addEventListener('load', (): void => resolve(), { once: true });
      image.addEventListener('error', (): void => reject(new Error(PDF_PRINT_IMAGE_ERROR)), {
        once: true,
      });
    });
  }

  private _open(images: HTMLImageElement[], firstPage: PageViewport): void {
    const { body, head } = this.document;
    const view: Window | null = this.document.defaultView;
    const siblings: Element[] = Array.from(body.children);

    const container: HTMLDivElement = this.document.createElement('div');
    container.className = PDF_PRINT_CONTAINER_CLASS;
    container.append(...images);

    const pageStyle: HTMLStyleElement = this.document.createElement('style');
    pageStyle.textContent = `@page { size: ${firstPage.width}pt ${firstPage.height}pt; margin: 0; }`;

    siblings.forEach((element: Element): void => element.classList.add(PDF_PRINT_HIDDEN_CLASS));
    head.append(pageStyle);
    body.append(container);

    const cleanup = (): void => {
      siblings.forEach((element: Element): void =>
        element.classList.remove(PDF_PRINT_HIDDEN_CLASS)
      );
      pageStyle.remove();
      container.remove();
      this._revoke(images);
    };

    if (!view) {
      cleanup();
      return;
    }

    view.addEventListener('afterprint', cleanup, { once: true });
    view.print();
  }

  private _revoke(images: readonly HTMLImageElement[]): void {
    images.forEach((image: HTMLImageElement): void => URL.revokeObjectURL(image.src));
  }
}
