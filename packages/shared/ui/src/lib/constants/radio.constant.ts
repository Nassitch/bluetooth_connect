export const RADIO_INDICATOR_CLASSES: string =
  'relative flex aspect-square size-4 shrink-0 items-center justify-center rounded-full border border-(--glace-light) bg-(--gray-glace-light) transition-colors data-checked:border-(--primary) data-checked:bg-(--primary)';

export const RADIO_BUTTON_CLASSES: string = `${RADIO_INDICATOR_CLASSES} cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-(--primary-light) aria-invalid:border-(--danger) aria-invalid:ring-3 aria-invalid:ring-(--danger)/20 aria-invalid:data-checked:border-(--primary) disabled:cursor-not-allowed disabled:opacity-50`;
