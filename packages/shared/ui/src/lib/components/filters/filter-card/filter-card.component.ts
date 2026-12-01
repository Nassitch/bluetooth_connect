import { Component, input, InputSignal, output, OutputEmitterRef, inject } from '@angular/core';
import { UiLabels } from '../../../config/ui-labels.interface';
import { UI_LABELS } from '../../../config/ui-labels.token';

@Component({
  selector: 'ui-filter-card',
  templateUrl: './filter-card.component.html',
  styleUrl: './filter-card.component.css',
  host: {
    class:
      'background-opacity-layer relative isolate flex origin-top flex-col gap-4 rounded-(--round-xs) border border-(--glace-light) p-6 transition duration-100 starting:-translate-y-2 starting:scale-95 starting:opacity-0',
  },
})
export class FilterCardComponent {
  private readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public title: InputSignal<string> = input.required<string>();
  public clearLabel: InputSignal<string> = input<string>(this.labels.common.clear);
  public clearable: InputSignal<boolean> = input<boolean>(false);

  public cleared: OutputEmitterRef<void> = output<void>();
}
