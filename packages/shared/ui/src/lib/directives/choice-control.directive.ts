import {
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  InputSignal,
  OnInit,
  Signal,
} from '@angular/core';
import { ChoiceRole } from '../models/choice-role.type';
import { RadioGroupItem } from '../models/radio-group-item.interface';
import { RadioGroupDirective } from './radio-group.directive';

@Directive({
  selector: '[uiChoiceControl]',
  host: {
    '[attr.role]': 'role()',
    '[attr.aria-checked]': 'ariaChecked()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.tabindex]': 'tabIndex()',
    '(keydown.space)': 'activate($event)',
    '(keydown.enter)': 'activate($event)',
  },
})
export class ChoiceControlDirective implements RadioGroupItem, OnInit {
  public readonly role: InputSignal<ChoiceRole> = input.required<ChoiceRole>({
    alias: 'uiChoiceControl',
  });
  public readonly checked: InputSignal<boolean> = input<boolean>(false);
  public readonly disabled: InputSignal<boolean> = input<boolean>(false);

  public readonly element: HTMLElement =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly group: RadioGroupDirective | null = inject<RadioGroupDirective | null>(
    RadioGroupDirective,
    { optional: true }
  );

  private readonly destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef);

  public readonly navigable: Signal<boolean> = computed(
    (): boolean => this.role() === 'radio' && !this.disabled()
  );

  protected readonly ariaChecked: Signal<boolean | null> = computed((): boolean | null =>
    this.role() === 'button' ? null : this.checked()
  );

  protected readonly tabIndex: Signal<number> = computed((): number => {
    if (this.disabled()) {
      return -1;
    }
    if (!this.group || this.role() !== 'radio') {
      return 0;
    }
    return this.group.tabStop() === this ? 0 : -1;
  });

  public ngOnInit(): void {
    const group: RadioGroupDirective | null = this.group;
    if (group) {
      group.register(this);
      this.destroyRef.onDestroy((): void => group.unregister(this));
    }
  }

  protected activate(event: Event): void {
    event.preventDefault();
    if (!this.disabled()) {
      this.element.click();
    }
  }
}
