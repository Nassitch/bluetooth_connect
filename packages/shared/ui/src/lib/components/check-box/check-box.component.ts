import {
  Component,
  computed,
  input,
  InputSignal,
  signal,
  Signal,
  WritableSignal,
  output,
  OutputEmitterRef,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseFormControl } from '../../forms/base-form-control';
import { IconComponent } from '../icon/icon.component';
import { uniqueId } from '../../utils/unique-id.util';

@Component({
  selector: 'ui-check-box',
  imports: [IconComponent],
  templateUrl: './check-box.component.html',
  styleUrl: './check-box.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: CheckBoxComponent,
      multi: true,
    },
  ],
})
export class CheckBoxComponent extends BaseFormControl<boolean> {
  public label: InputSignal<string> = input<string>('');
  public description: InputSignal<string | undefined> = input<string | undefined>();
  public ariaLabel: InputSignal<string | undefined> = input<string | undefined>();
  public checked: InputSignal<boolean | undefined> = input<boolean | undefined>();
  public indeterminate: InputSignal<boolean> = input<boolean>(false);
  public required: InputSignal<boolean> = input<boolean>(false);
  public invalid: InputSignal<boolean> = input<boolean>(false);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public darkTheme: InputSignal<boolean> = input<boolean>(false);

  public checkedChange: OutputEmitterRef<boolean> = output<boolean>();

  public value: WritableSignal<boolean> = signal(false);

  protected readonly boxId: string = uniqueId('ui-check-box');
  protected readonly labelId: string = `${this.boxId}-label`;
  protected readonly contentId: string = `${this.boxId}-content`;
  protected readonly descriptionId: string = `${this.boxId}-description`;

  private readonly formDisabled: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly isDisabled: Signal<boolean> = computed(
    (): boolean => this.disabled() || this.formDisabled()
  );
  protected readonly ariaChecked: Signal<boolean | 'mixed'> = computed(
    (): boolean | 'mixed' => (this.indeterminate() ? 'mixed' : (this.checked() ?? this.value()))
  );
  protected readonly labelledBy: Signal<string | null> = computed((): string | null =>
    this.label() ? `${this.labelId} ${this.contentId}` : null
  );

  public writeValue(value: boolean): void {
    this.value.set(value);
  }

  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  public toggle(): void {
    if (this.isDisabled()) {
      return;
    }
    const newValue: boolean = !(this.checked() ?? this.value());
    this.value.set(newValue);
    this.onChange(newValue);
    this.onTouched();
    this.checkedChange.emit(newValue);
  }

  public toggleFromContent(event: MouseEvent): void {
    if (event.target instanceof Element && event.target.closest('a, button')) {
      return;
    }
    this.toggle();
  }

  protected onSpace(event: Event): void {
    event.preventDefault();
    this.toggle();
  }
}
