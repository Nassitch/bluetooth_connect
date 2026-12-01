import { FormControl, Validators } from '@angular/forms';
import { UI_LABELS_FR } from '../config/ui-labels.constant';
import { UiLabels } from '../config/ui-labels.interface';
import { mergeUiLabels } from '../config/ui-labels.util';
import { FormError } from './form-error';

describe('FormError', () => {
  it('should return null for an untouched control', () => {
    const control: FormControl<string> = new FormControl<string>('', {
      nonNullable: true,
      validators: Validators.required,
    });

    expect(FormError.getErrorMessage(control, UI_LABELS_FR)).toBeNull();
  });

  it('should resolve a message with its error detail', () => {
    const control: FormControl<string> = new FormControl<string>('ab', {
      nonNullable: true,
      validators: Validators.minLength(3),
    });
    control.markAsTouched();

    expect(FormError.getErrorMessage(control, UI_LABELS_FR)).toBe('Minimum 3 caractères requis');
  });

  it('should use an application-provided message', () => {
    const labels: UiLabels = mergeUiLabels(UI_LABELS_FR, {
      errors: { siret: (): string => 'Invalid SIRET' },
    });
    const control: FormControl<string> = new FormControl<string>('', { nonNullable: true });
    control.setErrors({ siret: true });
    control.markAsTouched();

    expect(FormError.getErrorMessage(control, labels)).toBe('Invalid SIRET');
  });

  it('should fall back to the generic message for an unknown error', () => {
    const control: FormControl<string> = new FormControl<string>('', { nonNullable: true });
    control.setErrors({ unknown: true });
    control.markAsTouched();

    expect(FormError.getErrorMessage(control, UI_LABELS_FR)).toBe(UI_LABELS_FR.fallbackError);
  });
});
