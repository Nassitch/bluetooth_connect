import { signal, WritableSignal } from '@angular/core';
import { FieldIds } from '../models/field-ids.interface';
import { fieldIds } from './field-ids.util';

describe('fieldIds', () => {
  it('should generate a distinct id for each field', () => {
    const first: FieldIds = fieldIds(signal<string | undefined>(undefined), 'ui-input');
    const second: FieldIds = fieldIds(signal<string | undefined>(undefined), 'ui-input');

    expect(first.fieldId()).toMatch(/^ui-input-\d+$/);
    expect(first.fieldId()).not.toBe(second.fieldId());
  });

  it('should prefer the id given by the consumer', () => {
    const id: WritableSignal<string | undefined> = signal<string | undefined>(undefined);
    const ids: FieldIds = fieldIds(id, 'ui-input');

    id.set('email');

    expect(ids.fieldId()).toBe('email');
    expect(ids.errorId()).toBe('email-error');
  });

  it('should derive the error id from the generated id', () => {
    const ids: FieldIds = fieldIds(signal<string | undefined>(''), 'ui-select');

    expect(ids.errorId()).toBe(`${ids.fieldId()}-error`);
  });
});
