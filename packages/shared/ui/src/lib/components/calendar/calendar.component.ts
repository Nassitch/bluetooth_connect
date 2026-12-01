import {
  afterRenderEffect,
  AfterRenderRef,
  Component,
  signal,
  WritableSignal,
  computed,
  effect,
  EffectRef,
  Signal,
  input,
  InputSignal,
  forwardRef,
  viewChild,
  ElementRef,
  inject,
} from '@angular/core';
import {
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  AbstractControl,
  ValidationErrors,
  Validator,
} from '@angular/forms';

import { BaseFormControl } from '../../forms/base-form-control';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { IconComponent } from '../icon/icon.component';
import { ButtonComponent } from '../button/button.component';
import { PopoverCoordinates } from '../../models/popover-coordinates.interface';
import { CalendarCell } from '../../models/calendar-cell.interface';
import { CalendarCellFlags } from '../../models/calendar-cell-flags.interface';
import { CalendarCellState } from '../../models/calendar-cell-state.type';
import { CalendarRange } from '../../models/calendar-range.interface';
import { CalendarView } from '../../models/calendar-view.type';
import {
  CALENDAR_CELL_CLASSES,
  CALENDAR_CELL_STATE_CLASSES,
  CALENDAR_DAY_CELLS,
  CALENDAR_GRID_CLASSES,
  CALENDAR_INPUT_CLASSES,
  CALENDAR_INPUT_MAX_LENGTH,
  CALENDAR_INPUT_PLACEHOLDER,
  CALENDAR_MONTH_YEAR_FORMAT,
  CALENDAR_POPOVER_HEIGHT,
  CALENDAR_POPOVER_OFFSET,
  CALENDAR_YEARS_AFTER,
  CALENDAR_YEARS_BEFORE,
} from '../../constants/calendar.constant';
import { OVERLAY_LISTENER_OPTIONS } from '../../constants/overlay.constant';
import { FormError } from '../../validators/form-error';
import { fieldIds } from '../../utils/field-ids.util';
import { FieldIds } from '../../models/field-ids.interface';
import {
  countCalendarDigits,
  formatCalendarDisplay,
  formatCalendarValue,
  locateCalendarCaret,
  maskCalendarInput,
  parseCalendarInput,
} from '../../utils/calendar-date.util';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-calendar',
  imports: [IconComponent, FieldErrorComponent, ButtonComponent],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof CalendarComponent => CalendarComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef((): typeof CalendarComponent => CalendarComponent),
      multi: true,
    },
  ],
})
export class CalendarComponent extends BaseFormControl<string> implements Validator {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public id: InputSignal<string | undefined> = input<string | undefined>();
  public label: InputSignal<string> = input<string>('');
  public placeholder: InputSignal<string> = input<string>(CALENDAR_INPUT_PLACEHOLDER);
  public required: InputSignal<boolean> = input<boolean>(false);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public control: InputSignal<AbstractControl | null> = input<AbstractControl | null>(null);
  public minDate: InputSignal<Date | null> = input<Date | null>(null);
  public maxDate: InputSignal<Date | null> = input<Date | null>(null);

  protected readonly calendarWrapper: Signal<ElementRef<HTMLDivElement> | undefined> =
    viewChild<ElementRef<HTMLDivElement>>('calendarWrapper');

  protected readonly isVisible: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly view: WritableSignal<CalendarView> = signal<CalendarView>('days');
  protected readonly selectedDate: WritableSignal<Date | null> = signal<Date | null>(null);
  protected readonly inputText: WritableSignal<string> = signal<string>('');
  protected readonly currentMonth: WritableSignal<number> = signal<number>(new Date().getMonth());
  protected readonly currentYear: WritableSignal<number> = signal<number>(new Date().getFullYear());
  protected readonly popoverPosition: WritableSignal<PopoverCoordinates> =
    signal<PopoverCoordinates>({
      top: 0,
      left: 0,
      width: 0,
    });
  protected disable: boolean = false;
  private opensUpwards: boolean = false;

  private readonly anchorEffect: EffectRef = effect(
    (onCleanup: (cleanup: () => void) => void): void => {
      if (!this.isVisible()) return;

      const reposition: () => void = (): void => this.calculatePopoverCoordinates();
      window.addEventListener('scroll', reposition, OVERLAY_LISTENER_OPTIONS);
      window.addEventListener('resize', reposition, OVERLAY_LISTENER_OPTIONS);

      onCleanup((): void => {
        window.removeEventListener('scroll', reposition, OVERLAY_LISTENER_OPTIONS);
        window.removeEventListener('resize', reposition, OVERLAY_LISTENER_OPTIONS);
      });
    }
  );

  protected readonly weekDays: readonly string[] = this.labels.calendar.weekDays;
  protected readonly inputClasses: string = CALENDAR_INPUT_CLASSES;
  protected readonly inputMaxLength: number = CALENDAR_INPUT_MAX_LENGTH;
  protected readonly ids: FieldIds = fieldIds(this.id, 'ui-calendar');
  protected readonly gridClasses: Record<CalendarView, string> = CALENDAR_GRID_CLASSES;
  protected readonly cellClasses: Record<CalendarView, string> = CALENDAR_CELL_CLASSES;
  protected readonly cellStateClasses: Record<CalendarCellState, string> =
    CALENDAR_CELL_STATE_CLASSES;

  protected readonly title: Signal<string> = computed((): string => {
    switch (this.view()) {
      case 'days':
        return CALENDAR_MONTH_YEAR_FORMAT.format(
          new Date(this.currentYear(), this.currentMonth(), 1)
        );
      case 'months':
        return this.currentYear().toString();
      case 'years':
        return `${this.yearBounds().start.getFullYear()} – ${this.yearBounds().end.getFullYear()}`;
    }
  });

  protected readonly canZoomOut: Signal<boolean> = computed((): boolean => this.view() !== 'years');

  protected readonly hasPreviousMonth: Signal<boolean> = computed(
    (): boolean =>
      !this.isRangeDisabled(this.monthRange(this.currentYear(), this.currentMonth() - 1))
  );

  protected readonly hasNextMonth: Signal<boolean> = computed(
    (): boolean =>
      !this.isRangeDisabled(this.monthRange(this.currentYear(), this.currentMonth() + 1))
  );

  private readonly yearBounds: Signal<CalendarRange> = computed((): CalendarRange => {
    const currentYear: number = new Date().getFullYear();

    return this.yearRange(
      this.minDate()?.getFullYear() ?? currentYear - CALENDAR_YEARS_BEFORE,
      this.maxDate()?.getFullYear() ?? currentYear + CALENDAR_YEARS_AFTER
    );
  });

  private readonly grid: Signal<ElementRef<HTMLDivElement> | undefined> =
    viewChild<ElementRef<HTMLDivElement>>('grid');

  private readonly yearScrollEffect: AfterRenderRef = afterRenderEffect((): void => {
    const grid: HTMLDivElement | undefined = this.grid()?.nativeElement;
    if (this.view() !== 'years' || !grid) return;

    const anchor: HTMLElement | null = grid.querySelector<HTMLElement>(
      `[data-value="${this.currentYear()}"]`
    );
    if (anchor) {
      grid.scrollTop = anchor.offsetTop - (grid.clientHeight - anchor.offsetHeight) / 2;
    }
  });

  protected readonly cells: Signal<CalendarCell[]> = computed((): CalendarCell[] => {
    switch (this.view()) {
      case 'days':
        return this.generateDayCells();
      case 'months':
        return this.generateMonthCells();
      case 'years':
        return this.generateYearCells();
    }
  });

  public writeValue(value: string): void {
    if (value) {
      const date: Date = new Date(value);
      if (!isNaN(date.getTime())) {
        this.selectedDate.set(date);
        this.showMonth(date);
      }
    } else {
      this.selectedDate.set(null);
    }
    this.syncInputText();
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disable = isDisabled;
  }

  public validate(): ValidationErrors | null {
    const text: string = this.inputText();
    if (!text) return null;

    const date: Date | null = parseCalendarInput(text);
    if (!date) return { invalidDate: true };

    return this.isRangeDisabled({ start: date, end: date }) ? { dateOutOfRange: true } : null;
  }

  protected hasError(): boolean {
    return FormError.hasError(this.control());
  }

  protected show(): void {
    if (!this.isDisabled()) {
      this.alignViewToBounds();
      this.view.set('years');
      this.opensUpwards = this.resolveOpensUpwards();
      this.calculatePopoverCoordinates();
      this.isVisible.set(true);
    }
  }

  protected hide(): void {
    this.isVisible.set(false);
    this.onTouched();
  }

  protected onInput(event: Event): void {
    const field: HTMLInputElement = event.target as HTMLInputElement;
    const caret: number = field.selectionStart ?? field.value.length;
    const isCaretAtEnd: boolean = caret === field.value.length;
    const isDeleting: boolean = event instanceof InputEvent && event.inputType.startsWith('delete');
    const masked: string = maskCalendarInput(field.value, isDeleting);
    const nextCaret: number = isCaretAtEnd
      ? masked.length
      : locateCalendarCaret(masked, countCalendarDigits(field.value.slice(0, caret)));

    field.value = masked;
    field.setSelectionRange(nextCaret, nextCaret);
    this.inputText.set(masked);
    this.commitInputText(masked);
  }

  protected onBlur(): void {
    this.onTouched();
  }

  protected shiftMonth(step: number): void {
    this.showMonth(new Date(this.currentYear(), this.currentMonth() + step, 1));
  }

  protected zoomOut(): void {
    this.view.set(this.view() === 'days' ? 'months' : 'years');
  }

  protected select(cell: CalendarCell): void {
    if (cell.isDisabled) return;

    switch (this.view()) {
      case 'days':
        this.selectDate(new Date(cell.value));
        break;
      case 'months':
        this.currentMonth.set(cell.value);
        this.view.set('days');
        break;
      case 'years':
        this.currentYear.set(cell.value);
        this.view.set('months');
        break;
    }
  }

  private alignViewToBounds(): void {
    if (this.selectedDate()) return;

    const max: Date | null = this.maxDate();
    if (max) {
      this.showMonth(max);
    }
  }

  private selectDate(date: Date): void {
    this.inputText.set(formatCalendarDisplay(date));
    this.applyDate(date);
    this.hide();
  }

  private applyDate(date: Date): void {
    this.selectedDate.set(date);
    this.showMonth(date);
    this.onChange(formatCalendarValue(date));
  }

  private commitInputText(text: string): void {
    const date: Date | null = parseCalendarInput(text);

    if (date && !this.isRangeDisabled({ start: date, end: date })) {
      this.applyDate(date);
      return;
    }

    this.selectedDate.set(null);
    this.onChange('');
  }

  private syncInputText(): void {
    const date: Date | null = this.selectedDate();
    this.inputText.set(date ? formatCalendarDisplay(date) : '');
  }

  private showMonth(date: Date): void {
    this.currentMonth.set(date.getMonth());
    this.currentYear.set(date.getFullYear());
  }

  private isDisabled(): boolean {
    return this.disable || this.disabled();
  }

  private monthRange(year: number, month: number): CalendarRange {
    return { start: new Date(year, month, 1), end: new Date(year, month + 1, 0) };
  }

  private yearRange(firstYear: number, lastYear: number): CalendarRange {
    return { start: new Date(firstYear, 0, 1), end: new Date(lastYear, 11, 31) };
  }

  private isRangeDisabled({ start, end }: CalendarRange): boolean {
    const min: Date | null = this.minDate();
    const max: Date | null = this.maxDate();

    return (!!min && end < min) || (!!max && start > max);
  }

  private generateDayCells(): CalendarCell[] {
    const year: number = this.currentYear();
    const month: number = this.currentMonth();
    const offset: number =
      (new Date(year, month, 1).getDay() + this.weekDays.length - 1) % this.weekDays.length;
    const today: Date = new Date();
    const selected: Date | null = this.selectedDate();

    return Array.from({ length: CALENDAR_DAY_CELLS }, (_: unknown, index: number): CalendarCell => {
      const date: Date = new Date(year, month, 1 - offset + index);

      return this.toCell(date.getTime(), date.getDate().toString(), {
        isSelected: !!selected && this.isSameDay(date, selected),
        isCurrent: this.isSameDay(date, today),
        isMuted: date.getMonth() !== month,
        isDisabled: this.isRangeDisabled({ start: date, end: date }),
      });
    });
  }

  private generateMonthCells(): CalendarCell[] {
    const year: number = this.currentYear();
    const today: Date = new Date();
    const selected: Date | null = this.selectedDate();

    return this.labels.calendar.monthNames.map((label: string, month: number): CalendarCell =>
      this.toCell(month, label, {
        isSelected: !!selected && selected.getFullYear() === year && selected.getMonth() === month,
        isCurrent: today.getFullYear() === year && today.getMonth() === month,
        isDisabled: this.isRangeDisabled(this.monthRange(year, month)),
      })
    );
  }

  private generateYearCells(): CalendarCell[] {
    const start: number = this.yearBounds().start.getFullYear();
    const selected: Date | null = this.selectedDate();
    const currentYear: number = new Date().getFullYear();

    return Array.from(
      { length: this.yearBounds().end.getFullYear() - start + 1 },
      (_: unknown, index: number): CalendarCell => {
        const year: number = start + index;

        return this.toCell(year, year.toString(), {
          isSelected: selected?.getFullYear() === year,
          isCurrent: currentYear === year,
          isDisabled: false,
        });
      }
    );
  }

  private toCell(value: number, label: string, flags: CalendarCellFlags): CalendarCell {
    return {
      value,
      label,
      state: flags.isSelected
        ? 'selected'
        : flags.isCurrent
          ? 'current'
          : flags.isMuted
            ? 'muted'
            : 'default',
      isCurrent: flags.isCurrent,
      isDisabled: flags.isDisabled,
    };
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  private wrapperRect(): DOMRect | null {
    return this.calendarWrapper()?.nativeElement.getBoundingClientRect() ?? null;
  }

  private resolveOpensUpwards(): boolean {
    const rect: DOMRect | null = this.wrapperRect();
    if (!rect) return false;

    const required: number = CALENDAR_POPOVER_HEIGHT + CALENDAR_POPOVER_OFFSET;

    return window.innerHeight - rect.bottom < required && rect.top > required;
  }

  private calculatePopoverCoordinates(): void {
    const rect: DOMRect | null = this.wrapperRect();
    if (!rect) return;

    this.popoverPosition.set({
      top: this.opensUpwards
        ? rect.top - CALENDAR_POPOVER_HEIGHT - CALENDAR_POPOVER_OFFSET
        : rect.bottom + CALENDAR_POPOVER_OFFSET,
      left: rect.left,
      width: rect.width,
    });
  }
}
