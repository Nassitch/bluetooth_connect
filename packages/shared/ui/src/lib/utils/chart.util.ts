import {
  BarChartBar,
  BarChartGroup,
  BarChartGroupView,
  BarChartSeries,
} from '../models/bar-chart.interface';
import { BarPart, ChartSegment, DonutArc } from '../models/chart-segment.interface';
import {
  CHART_PATH_LENGTH,
  CHART_PERCENT_SCALE,
  DONUT_CAP_EXTENT,
  DONUT_SEGMENT_GAP,
} from '../constants/chart.constant';

export function chartTotal(segments: readonly ChartSegment[]): number {
  return segments.reduce(
    (total: number, segment: ChartSegment): number => total + segment.value,
    0
  );
}

function visibleSegments(segments: readonly ChartSegment[]): ChartSegment[] {
  return segments.filter((segment: ChartSegment): boolean => segment.value > 0);
}

export function toDonutArcs(segments: readonly ChartSegment[]): DonutArc[] {
  const visible: ChartSegment[] = visibleSegments(segments);
  const total: number = chartTotal(visible);
  const separated: boolean = visible.length > 1;
  const shift: number = separated ? DONUT_SEGMENT_GAP / 2 + DONUT_CAP_EXTENT : 0;
  const trim: number = separated ? DONUT_SEGMENT_GAP + 2 * DONUT_CAP_EXTENT : 0;
  let start: number = 0;

  return visible.map((segment: ChartSegment): DonutArc => {
    const length: number = (segment.value / total) * CHART_PATH_LENGTH;
    const arc: DonutArc = {
      ...segment,
      dashArray: `${Math.max(length - trim, 0)} ${CHART_PATH_LENGTH}`,
      dashOffset: -(start + shift),
    };
    start += length;
    return arc;
  });
}

export function toBarParts(segments: readonly ChartSegment[]): BarPart[] {
  const visible: ChartSegment[] = visibleSegments(segments);
  const total: number = chartTotal(visible);

  return visible.map((segment: ChartSegment): BarPart => ({
    ...segment,
    percent: (segment.value / total) * CHART_PERCENT_SCALE,
  }));
}

export function toBarChartGroups(
  groups: readonly BarChartGroup[],
  series: readonly BarChartSeries[]
): BarChartGroupView[] {
  const max: number = Math.max(
    0,
    ...groups.flatMap((group: BarChartGroup): number[] => group.values)
  );

  return groups.map((group: BarChartGroup): BarChartGroupView => ({
    key: group.key,
    label: group.label,
    bars: series.map((serie: BarChartSeries, index: number): BarChartBar => ({
      key: serie.key,
      label: serie.label,
      tone: serie.tone,
      value: group.values[index] ?? 0,
      percent: max > 0 ? ((group.values[index] ?? 0) / max) * CHART_PERCENT_SCALE : 0,
    })),
  }));
}

export function barChartSummary(
  groups: readonly BarChartGroup[],
  series: readonly BarChartSeries[]
): string {
  return groups
    .map(
      (group: BarChartGroup): string =>
        `${group.label} : ${series
          .map(
            (serie: BarChartSeries, index: number): string =>
              `${serie.label} ${group.values[index] ?? 0}`
          )
          .join(', ')}`
    )
    .join(' ; ');
}

export function chartSummary(segments: readonly ChartSegment[]): string {
  return visibleSegments(segments)
    .map(
      (segment: ChartSegment): string => `${segment.label} : ${segment.display ?? segment.value}`
    )
    .join(', ');
}
