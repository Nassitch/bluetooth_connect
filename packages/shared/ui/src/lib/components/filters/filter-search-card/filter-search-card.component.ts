import { Component, input, InputSignal, output, OutputEmitterRef, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { InputComponent } from '../../input/input.component';
import { FilterForm, SearchFilterDef } from '../../../models/filter.type';
import { FilterCardComponent } from '../filter-card/filter-card.component';
import { UiLabels } from '../../../config/ui-labels.interface';
import { UI_LABELS } from '../../../config/ui-labels.token';

@Component({
  selector: 'ui-filter-search-card',
  imports: [ReactiveFormsModule, FilterCardComponent, InputComponent],
  templateUrl: './filter-search-card.component.html',
  styleUrl: './filter-search-card.component.css',
})
export class FilterSearchCardComponent<K extends string> {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public form: InputSignal<FilterForm<K>> = input.required<FilterForm<K>>();
  public fields: InputSignal<ReadonlyArray<SearchFilterDef<K>>> =
    input.required<ReadonlyArray<SearchFilterDef<K>>>();
  public clearable: InputSignal<boolean> = input<boolean>(false);

  public cleared: OutputEmitterRef<void> = output<void>();
}
