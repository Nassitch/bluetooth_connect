export const DOCUMENT_VIEWER_ZOOM_LEVELS: readonly number[] = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

export const DOCUMENT_VIEWER_DEFAULT_ZOOM_INDEX: number = DOCUMENT_VIEWER_ZOOM_LEVELS.indexOf(1);

export const DOCUMENT_VIEWER_PERCENT_SCALE: number = 100;

export const DOCUMENT_VIEWER_MAX_PIXEL_RATIO: number = 2;

export const DOCUMENT_VIEWER_TOUCH_MAX_CANVAS_PIXELS: number = 5242880;

export const DOCUMENT_VIEWER_DESKTOP_MAX_CANVAS_PIXELS: number = 33554432;

export const DOCUMENT_VIEWER_TOUCH_QUERY: string = '(pointer: coarse)';

export const DOCUMENT_VIEWER_TOUCH_CACHE_PIXELS: number = 16777216;

export const DOCUMENT_VIEWER_DESKTOP_CACHE_PIXELS: number = 67108864;

export const DOCUMENT_TEXT_LAYER_IDLE_TIMEOUT_MS: number = 500;

export const DOCUMENT_PAGE_RENDER_DELAY_MS: number = 200;

export const DOCUMENT_VIEWER_SELECTING_CLASS: string = 'document-selecting';

export const DOCUMENT_PAGE_PRELOAD_MARGIN: string = '100% 0px';

export const DOCUMENT_VIEWER_SCROLL_END_TOLERANCE_PX: number = 1;
