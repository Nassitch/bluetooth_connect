import { DialogSize } from '../models/dialog-size.type';

export const DIALOG_SIZE_CLASSES: Readonly<Record<DialogSize, string>> = {
  xs: 'max-w-sm',
  s: 'max-w-md',
  m: 'max-w-lg',
  l: 'max-w-2xl',
  xl: 'max-w-4xl',
  xxl: 'max-w-6xl',
  full: 'max-w-8xl',
};

export const DIALOG_OVERLAY_CLASSES: string =
  'dialog-overlay fixed inset-0 z-50 flex items-center justify-center bg-(--black)/70 shadow-lg backdrop-blur-sm p-4';
export const DIALOG_OVERLAY_MOBILE_CLASSES: string = 'max-md:p-0 max-md:backdrop-filter-none';

export const DIALOG_HEIGHT_CLASSES: string = 'max-h-[90vh]';
export const DIALOG_FULL_HEIGHT_CLASSES: string = 'min-h-[80vh] max-h-[90vh]';
export const DIALOG_HEIGHT_MOBILE_CLASSES: string = 'max-md:h-dvh max-md:max-h-none';

export const DIALOG_CONTAINER_CLASSES: string =
  'dialog-container relative flex flex-col w-full outline-none bg-(--background-light) rounded-(--round-s) border border-(--glace-light) shadow-xl transition-all';
export const DIALOG_CONTAINER_BORDERED_CLASSES: string = 'overflow-hidden';
export const DIALOG_CONTAINER_PADDED_CLASSES: string = 'p-4 pb-10';
export const DIALOG_CONTAINER_MOBILE_CLASSES: string =
  'max-md:rounded-none max-md:border-0 max-md:p-0 max-md:pb-0';

export const DIALOG_BODY_CLASSES: string = 'flex-1 overflow-y-auto scrollbar-thin';
export const DIALOG_BODY_MOBILE_CLASSES: string = 'min-h-0';

export const DIALOG_CONTENT_CLASSES: string = 'px-6 py-4';
export const DIALOG_CONTENT_BORDERED_CLASSES: string = 'px-8 py-8';
export const DIALOG_CONTENT_MOBILE_CLASSES: string = 'max-md:h-full max-md:p-3';

export const DIALOG_HEADER_CLASSES: string =
  'flex items-center justify-between px-6 py-4 flex-shrink-0';
export const DIALOG_HEADER_BORDERED_CLASSES: string =
  'flex items-center justify-between px-8 py-6 flex-shrink-0 bg-(--background) rounded-t-(--round-s)';

export const DIALOG_FOOTER_CLASSES: string =
  'flex-shrink-0 px-6 py-4 bg-(--background) border-t border-(--text-secondary) rounded-b-(--round-s)';
export const DIALOG_FOOTER_BORDERED_CLASSES: string =
  'flex justify-center items-center mx-auto w-full px-8 py-6 bg-(--background) rounded-b-(--round-s)';
