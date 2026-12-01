import { Component, input, InputSignal, output, OutputEmitterRef, inject } from '@angular/core';
import { BadgeComponent } from '../../badge/badge.component';
import { FilterChip } from '../../../models/filter.type';
import { UiLabels } from '../../../config/ui-labels.interface';
import { UI_LABELS } from '../../../config/ui-labels.token';

@Component({
  selector: 'ui-filter-chips',
  imports: [BadgeComponent],
  templateUrl: './filter-chips.component.html',
  styleUrl: './filter-chips.component.css',
})
export class FilterChipsComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public chips: InputSignal<FilterChip[]> = input<FilterChip[]>([]);

  public removed: OutputEmitterRef<string> = output<string>();
  public resetAll: OutputEmitterRef<void> = output<void>();
}
