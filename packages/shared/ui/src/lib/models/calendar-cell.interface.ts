import { CalendarCellState } from './calendar-cell-state.type';

export interface CalendarCell {
  value: number;
  label: string;
  state: CalendarCellState;
  isCurrent: boolean;
  isDisabled: boolean;
}
