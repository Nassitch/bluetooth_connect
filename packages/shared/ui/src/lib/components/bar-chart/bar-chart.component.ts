import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { BarChartGroup, BarChartGroupView, BarChartSeries } from '../../models/bar-chart.interface';
import { CHART_TONE_CLASSES } from '../../constants/chart.constant';
import { barChartSummary, toBarChartGroups } from '../../utils/chart.util';

@Component({
  selector: 'ui-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.css',
  host: {
    class: 'flex flex-col gap-5',
  },
})
export class BarChartComponent {
  public readonly groups: InputSignal<BarChartGroup[]> = input.required<BarChartGroup[]>();
  public readonly series: InputSignal<BarChartSeries[]> = input.required<BarChartSeries[]>();
  public readonly title: InputSignal<string> = input.required<string>();

  protected readonly toneClasses: typeof CHART_TONE_CLASSES = CHART_TONE_CLASSES;

  protected readonly views: Signal<BarChartGroupView[]> = computed((): BarChartGroupView[] =>
    toBarChartGroups(this.groups(), this.series())
  );

  protected readonly ariaLabel: Signal<string> = computed(
    (): string => `${this.title()} — ${barChartSummary(this.groups(), this.series())}`
  );
}
