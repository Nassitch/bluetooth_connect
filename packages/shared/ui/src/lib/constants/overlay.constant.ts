export const OVERLAY_LISTENER_OPTIONS: AddEventListenerOptions = {
  capture: true,
  passive: true,
};

export const POPOVER_OVERLAY_GAP: number = 8;

export const POPOVER_VIEWPORT_MARGIN: number = 8;

export const OVERLAY_FOCUS_TARGET_SELECTOR: string = '[role="dialog"], [role="alertdialog"]';

export const OVERLAY_FOCUSABLE_SELECTOR: string = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');
