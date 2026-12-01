import { PDFJS_CANCELLATION_ERRORS } from '../constants/pdfjs.constants';

export const isPdfjsCancellation = (error: unknown): boolean =>
  error instanceof Error && PDFJS_CANCELLATION_ERRORS.has(error.name);

export const reportPdfjsFailure = (error: unknown): void => {
  if (!isPdfjsCancellation(error)) {
    console.error(error);
  }
};
