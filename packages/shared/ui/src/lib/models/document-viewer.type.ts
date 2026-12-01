import type { Observable } from 'rxjs';
import type { PDFDocumentProxy, PDFPageProxy } from './pdfjs.type';

export type FileBlobLoader = () => Observable<Blob>;

export interface PdfDocumentView {
  blob: Blob;
  document: PDFDocumentProxy;
  firstPage: PDFPageProxy;
}
