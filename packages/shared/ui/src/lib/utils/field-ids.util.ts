import { computed, Signal } from '@angular/core';
import { FIELD_ERROR_ID_SUFFIX } from '../constants/form-field.constant';
import { FieldIds } from '../models/field-ids.interface';
import { uniqueId } from './unique-id.util';

export function fieldIds(id: Signal<string | undefined>, prefix: string): FieldIds {
  const generatedId: string = uniqueId(prefix);
  const fieldId: Signal<string> = computed((): string => id() || generatedId);
  return {
    fieldId,
    errorId: computed((): string => `${fieldId()}${FIELD_ERROR_ID_SUFFIX}`),
  };
}
