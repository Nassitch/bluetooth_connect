import { AbstractControl, ValidationErrors } from '@angular/forms';
import { UiErrorMessageFn } from '../config/ui-error-messages.type';
import { UiLabels } from '../config/ui-labels.interface';

export class FormError {
  static getErrorMessage(control: AbstractControl | null, labels: UiLabels): string | null {
    if (!control || !control.errors || !control.touched) {
      return null;
    }

    const errors: ValidationErrors = control.errors;
    const key: string | undefined = Object.keys(labels.errors).find(
      (errorKey: string): boolean => errorKey in errors
    );
    const message: UiErrorMessageFn | undefined = key ? labels.errors[key] : undefined;

    return message && key ? message(errors[key]) : labels.fallbackError;
  }

  static hasError(control: AbstractControl | null): boolean {
    return !!(control && control.errors && control.touched);
  }

  static getInputClasses(control: AbstractControl | null): string {
    if (!control || !control.touched) {
      return '';
    }

    return control.valid
      ? 'border-green-500 focus:border-green-600'
      : 'border-red-500 focus:border-red-600';
  }
}
