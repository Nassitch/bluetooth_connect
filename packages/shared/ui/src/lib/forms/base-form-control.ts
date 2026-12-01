import { ControlValueAccessor } from '@angular/forms';

export abstract class BaseFormControl<T> implements ControlValueAccessor {
  protected onChange: (value: T) => void = (): void => undefined;
  protected onTouched: () => void = (): void => undefined;

  public registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public abstract writeValue(value: T): void;
  public abstract setDisabledState(isDisabled: boolean): void;
}
