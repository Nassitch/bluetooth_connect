import {
  afterNextRender,
  Component,
  DOCUMENT,
  forwardRef,
  Injector,
  input,
  InputSignal,
  signal,
  WritableSignal,
  effect,
  computed,
  Signal,
  viewChild,
  ElementRef,
  inject,
} from '@angular/core';
import { AbstractControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormError } from '../../validators/form-error';
import { BaseFormControl } from '../../forms/base-form-control';
import { IconComponent } from '../icon/icon.component';
import { InfoTooltipComponent } from '../info-tooltip/info-tooltip.component';
import { FieldErrorComponent } from '../field-error/field-error.component';
import { fieldIds } from '../../utils/field-ids.util';
import { FieldIds } from '../../models/field-ids.interface';
import { SELECT_OPEN_KEYS } from '../../constants/select.constant';
import { isListNavigationKey, nextListIndex } from '../../utils/list-navigation.util';
import {
  FIELD_DARK_CLASSES,
  FIELD_LIGHT_CLASSES,
  FIELD_TRIGGER_CLASSES,
} from '../../constants/form-field.constant';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-select',
  imports: [IconComponent, InfoTooltipComponent, FieldErrorComponent],
  templateUrl: './select.component.html',
  styleUrl: './select.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef((): typeof SelectComponent => SelectComponent),
      multi: true,
    },
  ],
})
export class SelectComponent extends BaseFormControl<string | null> {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public label: InputSignal<string> = input.required<string>();
  public hideLabel: InputSignal<boolean> = input<boolean>(false);
  public tooltip: InputSignal<string | undefined> = input<string | undefined>();
  public options: InputSignal<string[]> = input<string[]>([]);
  public control: InputSignal<AbstractControl | null> = input<AbstractControl | null>(null);
  public required: InputSignal<boolean> = input<boolean>(false);
  public id: InputSignal<string | undefined> = input<string | undefined>();
  public placeholder: InputSignal<string> = input<string>('');
  public darkTheme: InputSignal<boolean> = input<boolean>(false);
  public searchable: InputSignal<boolean> = input<boolean>(false);
  public searchPlaceholder: InputSignal<string> = input<string>(this.labels.common.searchPlaceholder);

  private readonly searchInput: Signal<ElementRef<HTMLInputElement> | undefined> =
    viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly trigger: Signal<ElementRef<HTMLButtonElement>> =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly popup: Signal<ElementRef<HTMLDivElement> | undefined> =
    viewChild<ElementRef<HTMLDivElement>>('popup');
  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly injector: Injector = inject<Injector>(Injector);

  public value: WritableSignal<string | null> = signal<string | null>(null);
  public disabled: WritableSignal<boolean> = signal<boolean>(false);
  public isOpen: WritableSignal<boolean> = signal<boolean>(false);
  public searchQuery: WritableSignal<string> = signal<string>('');
  protected readonly activeIndex: WritableSignal<number> = signal<number>(-1);
  protected readonly ids: FieldIds = fieldIds(this.id, 'ui-select');

  protected readonly activeDescendant: Signal<string | null> = computed((): string | null =>
    this.isOpen() && this.activeIndex() >= 0 && this.activeIndex() < this.displayOptions().length
      ? this.optionId(this.activeIndex())
      : null
  );


  protected readonly triggerClasses: Signal<string> = computed(
    (): string =>
      `${FIELD_TRIGGER_CLASSES} ${this.darkTheme() ? FIELD_DARK_CLASSES : FIELD_LIGHT_CLASSES}`
  );

  protected readonly displayOptions: Signal<string[]> = computed((): string[] => {
    const query: string = this.searchQuery().trim().toLowerCase();
    const base: string[] = this.options();
    return query
      ? base.filter((option: string): boolean => option.toLowerCase().includes(query))
      : base;
  });

  constructor() {
    super();

    effect((): void => {
      if (this.options().length > 0 && this.value() !== null && !this._matchOption(this.value())) {
        this.value.set(null);
      }
    });
  }

  public displayValue(): string {
    return (
      this._matchOption(this.value()) ??
      this.value() ??
      (this.placeholder() || this.labels.common.selectPlaceholder)
    );
  }

  public isSelected(option: string): boolean {
    const current: string | null = this.value();
    return current !== null && option.toLowerCase() === current.toLowerCase();
  }

  private _matchOption(value: string | null): string | null {
    if (value === null) {
      return null;
    }
    return (
      this.options().find(
        (option: string): boolean => option.toLowerCase() === value.toLowerCase()
      ) ?? null
    );
  }

  public writeValue(value: string | null): void {
    this.value.set(value);
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  public toggle(): void {
    if (this.disabled()) return;
    if (this.isOpen()) {
      this._close();
      return;
    }
    this._open();
  }

  public onSearch(event: Event): void {
    const query: string = (event.target as HTMLInputElement).value;
    this.searchQuery.set(query);
    this.activeIndex.set(this.displayOptions().length ? 0 : -1);
  }

  public selectOption(selectedValue: string): void {
    this.value.set(selectedValue);
    this.onChange(selectedValue);
    this._close();
  }

  public onClickOutside(_event: Event): void {
    if (this.isOpen()) {
      this._close();
    }
  }

  public hasError(): boolean {
    return FormError.hasError(this.control());
  }

  protected optionId(index: number): string {
    return `${this.ids.fieldId()}-option-${index}`;
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.isOpen()) {
      if (SELECT_OPEN_KEYS.includes(event.key)) {
        event.preventDefault();
        this._open();
      }
      return;
    }
    const typing: boolean = event.target instanceof HTMLInputElement;
    if (isListNavigationKey(event.key) && !(typing && (event.key === 'Home' || event.key === 'End'))) {
      event.preventDefault();
      this._moveActive(event.key);
      return;
    }
    if (event.key === 'Enter' || (event.key === ' ' && !typing)) {
      event.preventDefault();
      const option: string | undefined = this.displayOptions()[this.activeIndex()];
      if (option !== undefined) {
        this.selectOption(option);
      }
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this._close();
      return;
    }
    if (event.key === 'Tab') {
      this._close();
    }
  }

  private _open(): void {
    const selected: number = this.displayOptions().findIndex((option: string): boolean =>
      this.isSelected(option)
    );
    this.activeIndex.set(selected >= 0 ? selected : this.displayOptions().length ? 0 : -1);
    this.isOpen.set(true);
    afterNextRender(
      {
        write: (): void => {
          if (this.searchable()) {
            this.searchInput()?.nativeElement.focus();
          }
          this._scrollActiveIntoView();
        },
      },
      { injector: this.injector }
    );
  }

  private _close(): void {
    const focusInside: boolean =
      this.popup()?.nativeElement.contains(this.document.activeElement) ?? false;
    this.isOpen.set(false);
    this.searchQuery.set('');
    this.activeIndex.set(-1);
    this.onTouched();
    if (focusInside) {
      this.trigger().nativeElement.focus();
    }
  }

  private _moveActive(key: string): void {
    this.activeIndex.set(nextListIndex(key, this.activeIndex(), this.displayOptions().length));
    this._scrollActiveIntoView();
  }

  private _scrollActiveIntoView(): void {
    this.popup()
      ?.nativeElement.querySelectorAll<HTMLElement>('[role="option"]')
      [this.activeIndex()]?.scrollIntoView({ block: 'nearest' });
  }
}
