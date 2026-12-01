import { Component, input, InputSignal, output, OutputEmitterRef } from '@angular/core';
import { RadioComponent } from '../../radio/radio.component';
import { FILTER_ALL } from '../../../constants/filter.constant';
import { FilterOption } from '../../../models/filter.type';
import { FilterCardComponent } from '../filter-card/filter-card.component';
import { RadioGroupDirective } from '../../../directives/radio-group.directive';
import { ChoiceControlDirective } from '../../../directives/choice-control.directive';

@Component({
  selector: 'ui-filter-choice-card',
  imports: [FilterCardComponent, RadioComponent, RadioGroupDirective, ChoiceControlDirective],
  templateUrl: './filter-choice-card.component.html',
  styleUrl: './filter-choice-card.component.css',
})
export class FilterChoiceCardComponent {
  public title: InputSignal<string> = input.required<string>();
  public options: InputSignal<FilterOption[]> = input.required<FilterOption[]>();
  public value: InputSignal<string> = input<string>(FILTER_ALL);

  public selected: OutputEmitterRef<string> = output<string>();
  public cleared: OutputEmitterRef<void> = output<void>();

  protected readonly filterAll: string = FILTER_ALL;
}
