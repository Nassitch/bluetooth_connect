import {
  Component,
  forwardRef,
  InputSignal,
  input,
  signal,
  WritableSignal,
  output,
  OutputEmitterRef,
  effect,
  computed,
  Signal,
  inject,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { ToggleOption } from '../../models/toggle-option.interface';

import { IconComponent } from '../icon/icon.component';
import { IconService } from '../../services/icon.service';
import { BaseFormControl } from '../../forms/base-form-control';
import { RadioGroupDirective } from '../../directives/radio-group.directive';
import { ChoiceControlDirective } from '../../directives/choice-control.directive';
import {
  ToggleButtonPalette,
  ToggleButtonStyle,
  ToggleButtonTone,
  ToggleButtonVariant,
} from './toggle-button.type';
import {
  TOGGLE_BUTTON_DEFAULT_VARIANT,
  TOGGLE_BUTTON_STYLES,
  TOGGLE_BUTTON_TONES,
} from './toggle-button.constants';

@Component({
  selector: 'ui-toggle-button',
  imports: [IconComponent, RadioGroupDirective, ChoiceControlDirective],
  templateUrl: './toggle-button.component.html',
  styleUrl: './toggle-button.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof ToggleButtonComponent => ToggleButtonComponent),
      multi: true,
    },
  ],
})
export class ToggleButtonComponent extends BaseFormControl<string | number | boolean | null> {
  private readonly iconService: IconService = inject<IconService>(IconService);

  public options: InputSignal<ToggleOption[]> = input.required<ToggleOption[]>();
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public ariaLabel: InputSignal<string | undefined> = input<string | undefined>();
  public variant: InputSignal<ToggleButtonVariant> = input<ToggleButtonVariant>(
    TOGGLE_BUTTON_DEFAULT_VARIANT,
  );
  public tone: InputSignal<ToggleButtonTone | undefined> = input<ToggleButtonTone | undefined>(
    undefined,
  );
  public selectionChange: OutputEmitterRef<string | number | boolean> = output<
    string | number | boolean
  >();

  protected selectedValue: WritableSignal<string | number | boolean | null> = signal<
    string | number | boolean | null
  >(null);

  private readonly formDisabled: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly isDisabled: Signal<boolean> = computed(
    (): boolean => this.disabled() || this.formDisabled()
  );

  protected style: Signal<ToggleButtonStyle> = computed(
    (): ToggleButtonStyle => TOGGLE_BUTTON_STYLES[this.variant()],
  );

  protected palette: Signal<ToggleButtonPalette> = computed(
    (): ToggleButtonPalette => TOGGLE_BUTTON_TONES[this.tone() ?? this.style().defaultTone],
  );

  protected listClass: Signal<string> = computed(
    (): string => `${this.style().list} ${this.palette().list}`,
  );

  protected selectedIndex: Signal<number> = computed((): number => {
    const options: ToggleOption[] = this.options();
    const selectedValue: string | number | boolean | null = this.selectedValue();
    return options.findIndex((option: ToggleOption): boolean => option.value === selectedValue);
  });

  constructor() {
    super();
    effect((): void => {
      const options: ToggleOption[] = this.options();

      if (options.length > 0 && this.selectedValue() === null) {
        const initialValue: string | number | boolean = options[0]?.value;

        if (initialValue !== undefined) {
          this.selectedValue.set(initialValue);
        }
      }
    });
  }

  protected onOptionClick(option: ToggleOption): void {
    if (this.isDisabled() || option.disabled || this.isSelected(option)) {
      return;
    }

    this.selectedValue.set(option.value);
    this.onChange(this.selectedValue());
    this.onTouched();
    this.selectionChange.emit(this.selectedValue()!);
  }

  protected buttonClass(option: ToggleOption): string {
    const palette: ToggleButtonPalette = this.palette();
    const state: string = this.isSelected(option) ? palette.selected : palette.idle;
    const disabled: string =
      this.isDisabled() || option.disabled ? ' cursor-not-allowed opacity-50' : '';
    const stacked: string = option.icon ? ' flex-col' : '';
    return `${this.style().button} ${state}${disabled}${stacked}`;
  }

  protected iconOf(option: ToggleOption): string {
    return this.iconService.resolve(option.icon ?? '', this.isSelected(option));
  }

  protected isSelected(option: ToggleOption): boolean {
    return this.selectedValue() === option.value;
  }

  public writeValue(value: string | number | boolean | null): void {
    this.selectedValue.set(value);
  }

  public setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
