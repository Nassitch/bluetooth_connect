import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { ChartSegment, DonutArc } from '../../models/chart-segment.interface';
import { CHART_PATH_LENGTH, CHART_TONE_CLASSES } from '../../constants/chart.constant';
import { chartSummary, chartTotal, toDonutArcs } from '../../utils/chart.util';
import { CountUpComponent } from '../count-up/count-up.component';

@Component({
  selector: 'ui-donut-chart',
  imports: [CountUpComponent],
  templateUrl: './donut-chart.component.html',
  styleUrl: './donut-chart.component.css',
  host: {
    class: 'flex flex-col sm:flex-row items-center gap-8',
  },
})
export class DonutChartComponent {
  public readonly segments: InputSignal<ChartSegment[]> = input.required<ChartSegment[]>();
  public readonly title: InputSignal<string> = input.required<string>();
  public readonly centerLabel: InputSignal<string> = input<string>('');

  protected readonly pathLength: number = CHART_PATH_LENGTH;
  protected readonly toneClasses: typeof CHART_TONE_CLASSES = CHART_TONE_CLASSES;

  protected readonly arcs: Signal<DonutArc[]> = computed((): DonutArc[] =>
    toDonutArcs(this.segments())
  );

  protected readonly total: Signal<number> = computed((): number => chartTotal(this.segments()));

  protected readonly ariaLabel: Signal<string> = computed(
    (): string => `${this.title()} — ${chartSummary(this.segments())}`
  );
}
