import { version } from 'pdfjs-dist/package.json';
import { DateUtil } from '@crepuscule/core';

export const PDFJS_DEFAULT_BASE_URL: string = `pdfjs/${version}/`;
export const PDFJS_LIBRARY_FILE: string = 'pdf.min.mjs';
export const PDFJS_WORKER_FILE: string = 'pdf.worker.min.mjs';
export const PDFJS_CMAP_DIR: string = 'cmaps/';
export const PDFJS_STANDARD_FONT_DIR: string = 'standard_fonts/';
export const PDFJS_WASM_DIR: string = 'wasm/';
export const PDFJS_ICC_DIR: string = 'iccs/';

export const PDFJS_UNAVAILABLE_ERROR: string = 'PDF reader unavailable outside the browser';
export const PDFJS_LIBRARY_TIMEOUT_ERROR: string = 'PDF reader loading timed out';
export const PDFJS_DOCUMENT_ABORTED_ERROR: string = 'Document opening aborted';
export const PDFJS_CANCELLATION_ERRORS: ReadonlySet<string> = new Set<string>([
  'RenderingCancelledException',
  'AbortException',
]);

export const PDFJS_TEXT_LAYER_END_CLASS: string = 'endOfContent';

export const PDFJS_LIBRARY_TIMEOUT_MS: number = DateUtil.getExpirationDurationInSecondsMs(20);
