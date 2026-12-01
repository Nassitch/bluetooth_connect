import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { BarPart, ChartSegment } from '../../models/chart-segment.interface';
import { CHART_TONE_CLASSES } from '../../constants/chart.constant';
import { chartSummary, toBarParts } from '../../utils/chart.util';

@Component({
  selector: 'ui-split-bar',
  templateUrl: './split-bar.component.html',
  styleUrl: './split-bar.component.css',
  host: {
    class: 'flex flex-col gap-5',
  },
})
export class SplitBarComponent {
  public readonly segments: InputSignal<ChartSegment[]> = input.required<ChartSegment[]>();
  public readonly title: InputSignal<string> = input.required<string>();

  protected readonly toneClasses: typeof CHART_TONE_CLASSES = CHART_TONE_CLASSES;

  protected readonly parts: Signal<BarPart[]> = computed((): BarPart[] =>
    toBarParts(this.segments())
  );

  protected readonly ariaLabel: Signal<string> = computed(
    (): string => `${this.title()} — ${chartSummary(this.segments())}`
  );
}
