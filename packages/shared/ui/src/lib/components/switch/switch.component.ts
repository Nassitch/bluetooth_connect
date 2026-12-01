import {
  Component,
  computed,
  input,
  InputSignal,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseFormControl } from '../../forms/base-form-control';

@Component({
  selector: 'ui-switch',
  imports: [],
  templateUrl: './switch.component.html',
  styleUrl: './switch.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SwitchComponent,
      multi: true,
    },
  ],
})
export class SwitchComponent extends BaseFormControl<boolean> {
  public ariaLabelledby: InputSignal<string | undefined> = input<string | undefined>();

  protected readonly value: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly disabled: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly trackClass: Signal<string> = computed((): string =>
    this.value() ? 'bg-(--primary)' : 'bg-(--gray-glace-light)'
  );

  protected readonly thumbClass: Signal<string> = computed((): string =>
    this.value() ? 'translate-x-5' : 'translate-x-0'
  );

  public writeValue(value: boolean): void {
    this.value.set(value);
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected toggle(): void {
    if (this.disabled()) return;
    const newValue: boolean = !this.value();
    this.value.set(newValue);
    this.onChange(newValue);
    this.onTouched();
  }
}
