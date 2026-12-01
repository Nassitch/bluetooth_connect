import { ChartTone } from './chart-tone.type';

export interface BarChartSeries {
  key: string;
  label: string;
  tone: ChartTone;
}

export interface BarChartGroup {
  key: string;
  label: string;
  values: number[];
}

export interface BarChartBar {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
  percent: number;
}

export interface BarChartGroupView {
  key: string;
  label: string;
  bars: BarChartBar[];
}
