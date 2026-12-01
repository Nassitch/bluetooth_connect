import { computed, Directive, Signal, signal, WritableSignal } from '@angular/core';
import { BIDIRECTIONAL_LIST_KEYS } from '../constants/list-navigation.constant';
import { RadioGroupItem } from '../models/radio-group-item.interface';
import { compareDocumentOrder, nextListIndex } from '../utils/list-navigation.util';

@Directive({
  selector: '[uiRadioGroup]',
  host: {
    role: 'radiogroup',
    '(keydown)': 'onKeydown($event)',
  },
})
export class RadioGroupDirective {
  private readonly items: WritableSignal<readonly RadioGroupItem[]> = signal<
    readonly RadioGroupItem[]
  >([]);

  private readonly navigableItems: Signal<RadioGroupItem[]> = computed((): RadioGroupItem[] =>
    this.items()
      .filter((item: RadioGroupItem): boolean => item.navigable())
      .sort((first: RadioGroupItem, second: RadioGroupItem): number =>
        compareDocumentOrder(first.element, second.element)
      )
  );

  public readonly tabStop: Signal<RadioGroupItem | null> = computed(
    (): RadioGroupItem | null =>
      this.navigableItems().find((item: RadioGroupItem): boolean => item.checked()) ??
      this.navigableItems()[0] ??
      null
  );

  public register(item: RadioGroupItem): void {
    this.items.update((items: readonly RadioGroupItem[]): RadioGroupItem[] => [...items, item]);
  }

  public unregister(item: RadioGroupItem): void {
    this.items.update((items: readonly RadioGroupItem[]): RadioGroupItem[] =>
      items.filter((candidate: RadioGroupItem): boolean => candidate !== item)
    );
  }

  protected onKeydown(event: KeyboardEvent): void {
    const key: string | undefined = BIDIRECTIONAL_LIST_KEYS[event.key];
    if (!key || !(event.target instanceof Node)) {
      return;
    }
    const target: Node = event.target;
    const items: RadioGroupItem[] = this.navigableItems();
    const current: number = items.findIndex((item: RadioGroupItem): boolean =>
      item.element.contains(target)
    );
    if (current < 0) {
      return;
    }
    event.preventDefault();
    const next: RadioGroupItem = items[nextListIndex(key, current, items.length)];
    next.element.focus();
    if (!next.checked()) {
      next.element.click();
    }
  }
}
