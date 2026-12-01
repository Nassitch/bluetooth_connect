import {
  DOCUMENT_VIEWER_DESKTOP_CACHE_PIXELS,
  DOCUMENT_VIEWER_DESKTOP_MAX_CANVAS_PIXELS,
  DOCUMENT_VIEWER_MAX_PIXEL_RATIO,
  DOCUMENT_VIEWER_SCROLL_END_TOLERANCE_PX,
  DOCUMENT_VIEWER_TOUCH_CACHE_PIXELS,
  DOCUMENT_VIEWER_TOUCH_MAX_CANVAS_PIXELS,
  DOCUMENT_VIEWER_TOUCH_QUERY,
} from '../constants/document-viewer.constant';

export const pageIndexAtLine = (pages: readonly HTMLElement[], line: number): number => {
  const index: number = pages.findIndex(
    (page: HTMLElement): boolean => page.getBoundingClientRect().bottom >= line
  );
  return index === -1 ? Math.max(pages.length - 1, 0) : index;
};

export const isScrolledToEnd = (element: HTMLElement): boolean =>
  element.scrollHeight > element.clientHeight &&
  element.scrollTop + element.clientHeight >=
    element.scrollHeight - DOCUMENT_VIEWER_SCROLL_END_TOLERANCE_PX;

const isTouchDevice = (view: Window | null): boolean =>
  view?.matchMedia(DOCUMENT_VIEWER_TOUCH_QUERY).matches ?? false;

export const canvasPixelBudget = (view: Window | null): number =>
  isTouchDevice(view)
    ? DOCUMENT_VIEWER_TOUCH_MAX_CANVAS_PIXELS
    : DOCUMENT_VIEWER_DESKTOP_MAX_CANVAS_PIXELS;

export const canvasCacheBudget = (view: Window | null): number =>
  isTouchDevice(view) ? DOCUMENT_VIEWER_TOUCH_CACHE_PIXELS : DOCUMENT_VIEWER_DESKTOP_CACHE_PIXELS;

export const canvasPixelRatio = (
  devicePixelRatio: number,
  cssWidth: number,
  cssHeight: number,
  pixelBudget: number
): number =>
  Math.min(
    devicePixelRatio,
    DOCUMENT_VIEWER_MAX_PIXEL_RATIO,
    Math.sqrt(pixelBudget / Math.max(cssWidth * cssHeight, 1))
  );
