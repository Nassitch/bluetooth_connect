import { Component, input, InputSignal, output, OutputEmitterRef } from '@angular/core';
import { FilterOption } from '../../../models/filter.type';
import { CheckBoxComponent } from '../../check-box/check-box.component';
import { FilterCardComponent } from '../filter-card/filter-card.component';

@Component({
  selector: 'ui-filter-check-card',
  imports: [CheckBoxComponent, FilterCardComponent],
  templateUrl: './filter-check-card.component.html',
  styleUrl: './filter-check-card.component.css',
})
export class FilterCheckCardComponent {
  public title: InputSignal<string> = input.required<string>();
  public options: InputSignal<FilterOption[]> = input.required<FilterOption[]>();
  public values: InputSignal<string[]> = input<string[]>([]);

  public toggled: OutputEmitterRef<string> = output<string>();
  public cleared: OutputEmitterRef<void> = output<void>();
}
