import { CalendarCellState } from '../models/calendar-cell-state.type';
import { CalendarView } from '../models/calendar-view.type';
import { FIELD_BASE_CLASSES, FIELD_LIGHT_CLASSES } from './form-field.constant';

export const CALENDAR_POPOVER_HEIGHT: number = 360;

export const CALENDAR_POPOVER_OFFSET: number = 8;

export const CALENDAR_DAY_CELLS: number = 42;

export const CALENDAR_INPUT_SEPARATOR: string = '/';

export const CALENDAR_INPUT_SEPARATOR_POSITIONS: number[] = [2, 4];

export const CALENDAR_INPUT_DIGITS: number = 8;

export const CALENDAR_INPUT_MAX_LENGTH: number =
  CALENDAR_INPUT_DIGITS + CALENDAR_INPUT_SEPARATOR_POSITIONS.length;

export const CALENDAR_INPUT_PATTERN: RegExp = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export const CALENDAR_NON_DIGIT_PATTERN: RegExp = /\D/g;

export const CALENDAR_INPUT_PLACEHOLDER: string = 'JJ/MM/AAAA';

export const CALENDAR_INPUT_CLASSES: string = `${FIELD_BASE_CLASSES} ${FIELD_LIGHT_CLASSES} w-full rounded-(--round-xxs) pr-9 pl-2.5 tabular-nums placeholder:text-(--text-secondary)`;

export const CALENDAR_YEARS_BEFORE: number = 100;

export const CALENDAR_YEARS_AFTER: number = 10;

export const CALENDAR_MONTH_YEAR_FORMAT: Intl.DateTimeFormat = new Intl.DateTimeFormat('fr-FR', {
  month: 'long',
  year: 'numeric',
});

export const CALENDAR_GRID_CLASSES: Record<CalendarView, string> = {
  days: 'grid grid-cols-7 gap-1',
  months: 'grid grid-cols-4 gap-2',
  years: 'relative grid max-h-60 grid-cols-4 gap-2 overflow-y-auto overscroll-contain',
};

const CALENDAR_CELL_BASE_CLASSES: string =
  'flex cursor-pointer items-center justify-center rounded-(--round-xxs) text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-30';

export const CALENDAR_CELL_CLASSES: Record<CalendarView, string> = {
  days: `${CALENDAR_CELL_BASE_CLASSES} aspect-square`,
  months: `${CALENDAR_CELL_BASE_CLASSES} h-8 capitalize`,
  years: `${CALENDAR_CELL_BASE_CLASSES} h-8`,
};

const CALENDAR_CELL_HOVER_CLASSES: string =
  'enabled:hover:bg-(--primary-light) enabled:hover:text-(--primary)';

export const CALENDAR_CELL_STATE_CLASSES: Record<CalendarCellState, string> = {
  selected: 'bg-(--primary) text-(--white)',
  current: `text-(--primary) ${CALENDAR_CELL_HOVER_CLASSES}`,
  muted: `text-(--text-secondary)/20 ${CALENDAR_CELL_HOVER_CLASSES}`,
  default: `text-(--text-primary) ${CALENDAR_CELL_HOVER_CLASSES}`,
};
