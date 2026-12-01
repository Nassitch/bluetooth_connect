import { Component, input, InputSignal } from '@angular/core';
import { INFO_FIELD_EMPTY_VALUE } from '../../constants/info-field.constant';

@Component({
  selector: 'ui-info-field',
  templateUrl: './info-field.component.html',
  styleUrl: './info-field.component.css',
  host: {
    class: 'flex flex-col gap-0.5 min-w-0',
  },
})
export class InfoFieldComponent {
  public readonly label: InputSignal<string> = input.required<string>();
  public readonly value: InputSignal<string | number | null | undefined> = input<
    string | number | null | undefined
  >(undefined);

  protected readonly emptyValue: string = INFO_FIELD_EMPTY_VALUE;
}
