import {
  Component,
  forwardRef,
  input,
  InputSignal,
  OnDestroy,
  signal,
  WritableSignal,
  inject,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, AbstractControl } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { InfoTooltipComponent } from '../info-tooltip/info-tooltip.component';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { BaseFormControl } from '../../forms/base-form-control';
import {
  INPUT_NUMBER_DECREMENT_CLASSES,
  INPUT_NUMBER_FIELD_CLASSES,
  INPUT_NUMBER_INCREMENT_CLASSES,
  INPUT_NUMBER_REPEAT_DELAY_MS,
  INPUT_NUMBER_REPEAT_INTERVAL_MS,
} from '../../constants/input-number.constant';
import { FormError } from '../../validators/form-error';
import { fieldIds } from '../../utils/field-ids.util';
import { FieldIds } from '../../models/field-ids.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-input-number',
  imports: [IconComponent, InfoTooltipComponent, FieldErrorComponent],
  templateUrl: './input-number.component.html',
  styleUrl: './input-number.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof InputNumberComponent => InputNumberComponent),
      multi: true,
    },
  ],
})
export class InputNumberComponent extends BaseFormControl<number> implements OnDestroy {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public id: InputSignal<string | undefined> = input<string | undefined>();
  public label: InputSignal<string> = input.required<string>();
  public tooltip: InputSignal<string | undefined> = input<string | undefined>();
  public placeholder: InputSignal<string> = input<string>('');
  public required: InputSignal<boolean> = input<boolean>(false);
  public min: InputSignal<number> = input<number>(0);
  public max: InputSignal<number> = input<number>(999);
  public step: InputSignal<number> = input<number>(1);
  public decimals: InputSignal<number> = input<number>(-1);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public control: InputSignal<AbstractControl | null> = input<AbstractControl | null>(null);

  protected readonly value: WritableSignal<number> = signal<number>(0);
  protected readonly inputValue: WritableSignal<string> = signal<string>('0');
  protected disable: boolean = false;
  protected readonly fieldClasses: string = INPUT_NUMBER_FIELD_CLASSES;
  protected readonly decrementClasses: string = INPUT_NUMBER_DECREMENT_CLASSES;
  protected readonly incrementClasses: string = INPUT_NUMBER_INCREMENT_CLASSES;
  protected readonly ids: FieldIds = fieldIds(this.id, 'ui-input-number');

  private repeatTimeout: ReturnType<typeof setTimeout> | null = null;
  private repeatInterval: ReturnType<typeof setInterval> | null = null;

  public writeValue(value: number): void {
    const cleanValue: number = value ?? 0;
    this.value.set(cleanValue);
    this.inputValue.set(this.formatNumber(cleanValue));
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disable = isDisabled;
  }

  protected hasError(): boolean {
    return FormError.hasError(this.control());
  }

  public ngOnDestroy(): void {
    this.stopRepeat();
  }

  protected onInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    const rawValue: string = target.value;

    const numericValue: number = this.parseNumber(rawValue);
    if (!isNaN(numericValue)) {
      this.value.set(numericValue);
      this.inputValue.set(rawValue);
      this.onChange(numericValue);
    }
  }

  protected onBlur(): void {
    let finalValue: number = this.clampValue(this.value());

    if (this.decimals() >= 0) {
      finalValue = this.roundToDecimals(finalValue);
    }

    this.value.set(finalValue);
    this.inputValue.set(this.formatNumber(finalValue));
    this.onChange(finalValue);
    this.onTouched();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.stepBy(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.stepBy(-1);
    }
  }

  protected onStepPress(event: PointerEvent, direction: number): void {
    if (event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.stopRepeat();
    if (!this.stepBy(direction)) {
      return;
    }
    this.repeatTimeout = setTimeout((): void => {
      this.repeatInterval = setInterval((): void => {
        if (!this.stepBy(direction)) {
          this.stopRepeat();
        }
      }, INPUT_NUMBER_REPEAT_INTERVAL_MS);
    }, INPUT_NUMBER_REPEAT_DELAY_MS);
  }

  protected onStepClick(event: MouseEvent, direction: number): void {
    if (event.detail === 0) {
      this.stepBy(direction);
    }
  }

  protected stopRepeat(): void {
    if (this.repeatTimeout) {
      clearTimeout(this.repeatTimeout);
      this.repeatTimeout = null;
    }
    if (this.repeatInterval) {
      clearInterval(this.repeatInterval);
      this.repeatInterval = null;
    }
  }

  protected isDecrementDisabled(): boolean {
    return this.isDisabled() || this.value() <= this.min();
  }

  protected isIncrementDisabled(): boolean {
    return this.isDisabled() || this.value() >= this.max();
  }

  private stepBy(direction: number): boolean {
    const blocked: boolean =
      direction > 0 ? this.isIncrementDisabled() : this.isDecrementDisabled();
    if (blocked) {
      return false;
    }
    this.updateValue(this.value() + direction * this.step());
    return true;
  }

  private updateValue(newValue: number): void {
    const clamped: number = this.clampValue(newValue);
    const rounded: number = this.decimals() >= 0 ? this.roundToDecimals(clamped) : clamped;
    this.value.set(rounded);
    this.inputValue.set(this.formatNumber(rounded));
    this.onChange(rounded);
    this.onTouched();
  }

  private isDisabled(): boolean {
    return this.disable || this.disabled();
  }

  private clampValue(value: number): number {
    return Math.max(this.min(), Math.min(this.max(), value));
  }

  private parseNumber(value: string): number {
    const numericValue: number = parseFloat(value.replace(',', '.').replace(/[^\d.-]/g, ''));
    return isNaN(numericValue) ? 0 : numericValue;
  }

  private roundToDecimals(value: number): number {
    if (this.decimals() === 0) return Math.round(value);
    const factor: number = Math.pow(10, this.decimals());
    return Math.round(value * factor) / factor;
  }

  private formatNumber(value: number | null | undefined): string {
    const numValue: number =
      typeof value === 'number' ? value : this.parseNumber(String(value ?? 0));
    return this.decimals() >= 0 ? numValue.toFixed(this.decimals()) : numValue.toString();
  }
}
