import {
  Component,
  input,
  InputSignal,
  forwardRef,
  afterRenderEffect,
  ElementRef,
  viewChild,
  computed,
  Signal,
  signal,
  WritableSignal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ReactiveFormsModule, AbstractControl } from '@angular/forms';

import { FormError } from '../../validators/form-error';
import { BaseFormControl } from '../../forms/base-form-control';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { InfoTooltipComponent } from '../info-tooltip/info-tooltip.component';
import { TEXT_AREA_FIELD_SIZING_PROPERTY } from '../../constants/text-area.constant';
import { fieldIds } from '../../utils/field-ids.util';
import { controlChanges } from '../../utils/control-changes.util';
import { FieldIds } from '../../models/field-ids.interface';

@Component({
  selector: 'ui-text-area',
  imports: [ReactiveFormsModule, FieldErrorComponent, InfoTooltipComponent],
  templateUrl: './text-area.component.html',
  styleUrl: './text-area.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof TextAreaComponent => TextAreaComponent),
      multi: true,
    },
  ],
})
export class TextAreaComponent extends BaseFormControl<string> {
  public id: InputSignal<string | undefined> = input<string | undefined>();
  public label: InputSignal<string> = input.required<string>();
  public tooltip: InputSignal<string | undefined> = input<string | undefined>();
  public placeholder: InputSignal<string> = input<string>('');
  public required: InputSignal<boolean> = input<boolean>(false);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public darkTheme: InputSignal<boolean> = input<boolean>(false);
  public control: InputSignal<AbstractControl | null> = input<AbstractControl | null>(null);
  public rows: InputSignal<number> = input<number>(4);
  public maxLength: InputSignal<number | undefined> = input<number | undefined>();
  public autoResize: InputSignal<boolean> = input<boolean>(false);

  public value: WritableSignal<string> = signal<string>('');
  public disable: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly ids: FieldIds = fieldIds(this.id, 'ui-text-area');
  private readonly controlChange: Signal<number> = controlChanges(this.control);

  protected readonly textareaRef: Signal<ElementRef<HTMLTextAreaElement> | undefined> =
    viewChild<ElementRef<HTMLTextAreaElement>>('textarea');
  protected readonly characterCount: Signal<number> = computed((): number => this.value().length);
  protected readonly remainingCharacters: Signal<number | undefined> = computed(
    (): number | undefined => {
      const max: number | undefined = this.maxLength();
      return max !== undefined ? max - this.value().length : undefined;
    }
  );

  private readonly nativeFieldSizing: boolean =
    typeof CSS !== 'undefined' && CSS.supports(TEXT_AREA_FIELD_SIZING_PROPERTY, 'content');

  protected readonly scriptResize: Signal<boolean> = computed(
    (): boolean => this.autoResize() && !this.nativeFieldSizing
  );

  constructor() {
    super();

    afterRenderEffect((): void => {
      this.value();
      if (this.scriptResize()) {
        this.adjustTextareaHeight();
      }
    });
  }

  public writeValue(value: string): void {
    this.value.set(value || '');
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disable.set(isDisabled);
  }

  public onInput(event: Event): void {
    const target: HTMLTextAreaElement = event.target as HTMLTextAreaElement;
    this.value.set(target.value);
    this.onChange(target.value);
  }

  public onBlur(): void {
    this.onTouched();
  }

  private adjustTextareaHeight(): void {
    const textarea: HTMLTextAreaElement | undefined = this.textareaRef()?.nativeElement;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }

  protected readonly inputClasses: Signal<string> = computed((): string => {
    this.controlChange();
    return FormError.getInputClasses(this.control());
  });

  protected readonly hasError: Signal<boolean> = computed((): boolean => {
    this.controlChange();
    return FormError.hasError(this.control());
  });
}
