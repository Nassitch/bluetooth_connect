import { Signal } from '@angular/core';

export interface FieldIds {
  readonly fieldId: Signal<string>;
  readonly errorId: Signal<string>;
}
