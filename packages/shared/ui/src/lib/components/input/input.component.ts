import {
  Component,
  input,
  InputSignal,
  forwardRef,
  signal,
  computed,
  WritableSignal,
  Signal,
  effect,
  untracked,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ReactiveFormsModule, AbstractControl } from '@angular/forms';

import { Observable, Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconComponent } from '../icon/icon.component';
import { SpinnerComponent } from '../spinner/spinner.component';
import { InfoTooltipComponent } from '../info-tooltip/info-tooltip.component';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { FormError } from '../../validators/form-error';
import { BaseFormControl } from '../../forms/base-form-control';
import { TextSegment } from '../../models/text-segment.interface';
import { ValueTransformFn } from '../../models/value-transform-fn.type';
import { highlightMatches } from '../../utils/text-highlight.util';
import { listenWhile } from '../../utils/listen-while.util';
import { nextListIndex } from '../../utils/list-navigation.util';
import { uniqueId } from '../../utils/unique-id.util';
import { fieldIds } from '../../utils/field-ids.util';
import { controlChanges } from '../../utils/control-changes.util';
import { FieldIds } from '../../models/field-ids.interface';
import {
  FIELD_RULES_ID_SUFFIX,
  INPUT_AUTOCOMPLETE_DEBOUNCE_MS,
} from '../../constants/form-field.constant';
import { UiLabels, UiPasswordLabels } from '../../config/ui-labels.interface';
import { PasswordRequirement } from '../../models/password-requirement.interface';
import { PasswordStrength } from '../../models/password-strength.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

export type OptionLoaderFn = (value: string) => Observable<string[]>;
export type OptionDescriptionFn = (option: string) => string | undefined;

@Component({
  selector: 'ui-input',
  imports: [
    ReactiveFormsModule,
    IconComponent,
    SpinnerComponent,
    InfoTooltipComponent,
    FieldErrorComponent,
  ],
  templateUrl: './input.component.html',
  styleUrl: './input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof InputComponent => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent extends BaseFormControl<string> {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);
  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document: Document = inject<Document>(DOCUMENT);

  public id: InputSignal<string | undefined> = input<string | undefined>();
  public label: InputSignal<string> = input.required<string>();
  public tooltip: InputSignal<string | undefined> = input<string | undefined>();
  public type: InputSignal<string> = input<string>('text');
  public placeholder: InputSignal<string> = input<string>('');
  public autocomplete: InputSignal<string | null> = input<string | null>(null);
  public required: InputSignal<boolean> = input<boolean>(false);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public darkTheme: InputSignal<boolean> = input<boolean>(false);
  public control: InputSignal<AbstractControl | null> = input<AbstractControl | null>(null);
  public options: InputSignal<string[]> = input<string[]>([]);
  public optionsLoader: InputSignal<OptionLoaderFn | null> = input<OptionLoaderFn | null>(null);
  public optionDescription: InputSignal<OptionDescriptionFn | null> =
    input<OptionDescriptionFn | null>(null);
  public searchPlaceholder: InputSignal<string> = input<string>(this.labels.common.searchPlaceholder);
  public formatter: InputSignal<ValueTransformFn | null> = input<ValueTransformFn | null>(null);
  public parser: InputSignal<ValueTransformFn | null> = input<ValueTransformFn | null>(null);

  public value: WritableSignal<string> = signal<string>('');
  public disable: boolean = false;
  protected readonly showPassword: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly isOpen: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly loading: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly searchValue: WritableSignal<string> = signal<string>('');
  protected readonly activeIndex: WritableSignal<number> = signal<number>(-1);
  protected readonly listboxId: string = uniqueId('ui-input-listbox');
  protected readonly ids: FieldIds = fieldIds(this.id, 'ui-input');
  private readonly controlChange: Signal<number> = controlChanges(this.control);
  protected readonly rulesId: Signal<string> = computed(
    (): string => `${this.ids.fieldId()}${FIELD_RULES_ID_SUFFIX}`
  );

  private readonly dynamicOptions: WritableSignal<string[]> = signal<string[]>([]);
  private readonly search$: Subject<string> = new Subject<string>();

  protected readonly isAutocomplete: Signal<boolean> = computed(
    (): boolean => this.type() === 'autocomplete'
  );
  protected readonly currentType: Signal<string> = computed((): string => {
    if (this.type() === 'password') {
      return this.showPassword() ? 'text' : 'password';
    }
    if (this.type() === 'autocomplete') return 'text';
    return this.type();
  });
  protected readonly isPasswordField: Signal<boolean> = computed(
    (): boolean => this.type() === 'password'
  );
  protected readonly isSearchField: Signal<boolean> = computed(
    (): boolean => this.type() === 'search'
  );
  protected readonly isClearable: Signal<boolean> = computed(
    (): boolean =>
      (this.isSearchField() || this.isAutocomplete()) && !!this.value() && !this.disabled()
  );

  protected readonly displayOptions: Signal<string[]> = computed((): string[] => {
    if (this.optionsLoader()) {
      return this.dynamicOptions();
    }
    const query: string = this.value().trim().toLowerCase();
    const base: string[] = this.options();
    return query
      ? base.filter((option: string): boolean => option.toLowerCase().includes(query))
      : base;
  });

  protected readonly optionSegments: Signal<Map<string, TextSegment[]>> = computed(
    (): Map<string, TextSegment[]> => {
      const query: string = this.value();
      return new Map<string, TextSegment[]>(
        this.displayOptions().map((option: string): [string, TextSegment[]] => [
          option,
          highlightMatches(option, query),
        ])
      );
    }
  );

  protected readonly activeDescendant: Signal<string | null> = computed((): string | null =>
    this.isOpen() && this.activeIndex() >= 0 && this.activeIndex() < this.displayOptions().length
      ? this.optionId(this.activeIndex())
      : null
  );

  constructor() {
    super();

    listenWhile(this.isOpen, (): Document => this.document, {
      click: (event: Event): void => this.onClickOutside(event),
    });

    effect((): void => {
      if (this.optionsLoader()) {
        return;
      }
      const current: string = untracked((): string => this.value());
      if (this.options().length > 0 && !this.options().includes(current)) {
        this.value.set('');
      }
    });

    this.search$
      .pipe(debounceTime(INPUT_AUTOCOMPLETE_DEBOUNCE_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe((query: string): void => this._loadOptions(query));
  }

  public writeValue(value: string): void {
    this.value.set(this._format(value || ''));
  }

  protected resetField(): void {
    this.value.set('');
    this.searchValue.set('');
    this.isOpen.set(false);
    this.onChange('');
    this.onTouched();
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disable = isDisabled;
  }

  public onInput(event: Event): void {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    this._reformat(target);
    this.value.set(target.value);
    this.onChange(this._parse(target.value));

    if (this.isAutocomplete()) {
      this.searchValue.set(target.value);
      this.activeIndex.set(-1);
      this.isOpen.set(true);
      if (this.optionsLoader()) {
        this.loading.set(true);
        this.search$.next(target.value);
      }
    }
  }

  public onBlur(): void {
    this.onTouched();
  }

  public onFocus(): void {
    if (this.isAutocomplete() && this.searchValue()) {
      this.isOpen.set(true);
    }
  }

  public closeOptions(): void {
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  public selectOption(selectedValue: string): void {
    this.value.set(selectedValue);
    this.onChange(selectedValue);
    this.closeOptions();
    this.searchValue.set('');
  }

  protected describeOption(option: string): string | undefined {
    return this.optionDescription()?.(option);
  }

  protected optionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.isAutocomplete()) {
      return;
    }
    if (event.key === 'Escape') {
      if (this.isOpen()) {
        event.stopPropagation();
        this.closeOptions();
      }
      return;
    }
    if (event.key === 'Tab') {
      this.closeOptions();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.isOpen.set(true);
      this.activeIndex.set(
        nextListIndex(event.key, this.activeIndex(), this.displayOptions().length)
      );
      return;
    }
    const option: string | undefined = this.displayOptions()[this.activeIndex()];
    if (event.key === 'Enter' && this.isOpen() && option !== undefined) {
      event.preventDefault();
      this.selectOption(option);
    }
  }

  public onClickOutside(event: Event): void {
    if (this.isOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.closeOptions();
    }
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((current: boolean): boolean => !current);
  }

  protected readonly hasError: Signal<boolean> = computed((): boolean => {
    this.controlChange();
    return FormError.hasError(this.control());
  });

  protected readonly inputClasses: Signal<string> = computed((): string => {
    this.controlChange();
    return FormError.getInputClasses(this.control());
  });

  protected readonly isPasswordError: Signal<boolean> = computed((): boolean => {
    this.controlChange();
    const control: AbstractControl | null = this.control();
    return !!(control?.errors?.['strongPassword'] && control.touched);
  });

  protected readonly describedBy: Signal<string | null> = computed((): string | null => {
    if (!this.hasError() || this.isAutocomplete()) {
      return null;
    }
    return this.isPasswordError() ? this.rulesId() : this.ids.errorId();
  });

  protected readonly passwordRequirements: Signal<PasswordRequirement[]> = computed(
    (): PasswordRequirement[] => {
      this.controlChange();
      const control: AbstractControl | null = this.control();
      if (!control || !control.errors?.['strongPassword']) {
        return [];
      }

      const requirements: PasswordStrength = control.errors['strongPassword'];
      const labels: UiPasswordLabels = this.labels.password;
      return [
        { text: labels.minLength(requirements.minLength), valid: requirements.hasMinLength },
        { text: labels.maxLength(requirements.maxLength), valid: requirements.hasMaxLength },
        { text: labels.upperCase, valid: requirements.hasUpperCase },
        { text: labels.lowerCase, valid: requirements.hasLowerCase },
        { text: labels.numeric, valid: requirements.hasNumeric },
        { text: labels.specialChar, valid: requirements.hasSpecialChar },
        { text: labels.allowedChars, valid: requirements.hasAllowedChars },
      ];
    }
  );

  private _format(value: string): string {
    const formatter: ValueTransformFn | null = this.formatter();
    return formatter ? formatter(value) : value;
  }

  private _parse(value: string): string {
    const parser: ValueTransformFn | null = this.parser();
    return parser ? parser(value) : value;
  }

  private _reformat(target: HTMLInputElement): void {
    const formatted: string = this._format(target.value);
    if (formatted === target.value) return;

    const caret: number = target.selectionStart ?? target.value.length;
    const parsedBeforeCaret: number = this._parse(target.value.slice(0, caret)).length;
    target.value = formatted;

    let position: number = 0;
    while (
      position < formatted.length &&
      this._parse(formatted.slice(0, position)).length < parsedBeforeCaret
    ) {
      position++;
    }
    target.setSelectionRange(position, position);
  }

  private _loadOptions(query: string): void {
    const loader: OptionLoaderFn | null = this.optionsLoader();
    if (!loader) return;

    this.loading.set(true);
    loader(query)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (options: string[]): void => {
          this.dynamicOptions.set(options);
          this.loading.set(false);
        },
        error: (): void => {
          this.dynamicOptions.set([]);
          this.loading.set(false);
        },
      });
  }
}
