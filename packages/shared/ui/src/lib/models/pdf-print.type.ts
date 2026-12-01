export interface PdfPrintProgress {
  done: number;
  total: number;
}

export type PdfPrintProgressListener = (progress: PdfPrintProgress) => void;
