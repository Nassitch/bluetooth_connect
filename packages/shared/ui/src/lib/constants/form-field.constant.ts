export const FIELD_BASE_CLASSES: string =
  'h-8 min-w-0 border text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-(--primary-light) aria-invalid:border-(--danger) aria-invalid:ring-3 aria-invalid:ring-(--danger)/20 disabled:cursor-not-allowed disabled:opacity-50';

export const FIELD_LIGHT_CLASSES: string =
  'border-(--glace-light) bg-(--gray-glace-light) text-(--text-primary)';

export const FIELD_DARK_CLASSES: string =
  'border-(--gray-glace-dark) bg-(--gray-glace-dark)/30 text-(--white)';

export const FIELD_TRIGGER_CLASSES: string = `${FIELD_BASE_CLASSES} flex w-full cursor-pointer items-center justify-between gap-1.5 whitespace-nowrap rounded-(--round-xxs) py-2 pr-2 pl-2.5 text-left select-none data-placeholder:text-(--text-secondary)`;

export const FIELD_ERROR_SELECTOR: string = 'ui-field-error > p, [aria-invalid="true"]';

export const FIELD_ERROR_SCROLL_OPTIONS: ScrollIntoViewOptions = {
  behavior: 'smooth',
  block: 'center',
};

export const FIELD_ERROR_ID_SUFFIX: string = '-error';

export const FIELD_RULES_ID_SUFFIX: string = '-rules';

export const INPUT_AUTOCOMPLETE_DEBOUNCE_MS: number = 300;
