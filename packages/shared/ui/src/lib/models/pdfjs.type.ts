import type {
  PageViewport,
  PDFDocumentProxy,
  PDFPageProxy,
  PDFWorker,
  RenderTask,
  TextLayer,
} from 'pdfjs-dist';

export type PdfjsModule = typeof import('pdfjs-dist');

export type { PageViewport, PDFDocumentProxy, PDFPageProxy, PDFWorker, RenderTask, TextLayer };
