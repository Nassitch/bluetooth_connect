import { Signal } from '@angular/core';

export interface RadioGroupItem {
  readonly element: HTMLElement;
  readonly checked: Signal<boolean>;
  readonly navigable: Signal<boolean>;
}
