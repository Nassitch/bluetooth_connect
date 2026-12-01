import { Component, computed, inject, input, InputSignal, Signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { FormError } from '../../validators/form-error';
import { controlChanges } from '../../utils/control-changes.util';

@Component({
  selector: 'ui-field-error',
  templateUrl: './field-error.component.html',
  styleUrl: './field-error.component.css',
  host: { class: 'block w-full' },
})
export class FieldErrorComponent {
  public readonly control: InputSignal<AbstractControl | null> = input<AbstractControl | null>(
    null
  );
  public readonly customMessage: InputSignal<string | null> = input<string | null>(null);
  public readonly id: InputSignal<string | undefined> = input<string | undefined>();

  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);
  private readonly controlChange: Signal<number> = controlChanges(this.control);

  private readonly errorMessage: Signal<string | null> = computed((): string | null => {
    this.controlChange();
    return FormError.getErrorMessage(this.control(), this.labels);
  });

  protected readonly message: Signal<string | null> = computed((): string | null =>
    this.errorMessage() ? (this.customMessage() ?? this.errorMessage()) : null
  );
}
