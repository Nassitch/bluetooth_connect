import { ChartTone } from './chart-tone.type';

export interface ChartSegment {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
  display?: string;
}

export interface DonutArc extends ChartSegment {
  dashArray: string;
  dashOffset: number;
}

export interface BarPart extends ChartSegment {
  percent: number;
}

export interface ChartToneClasses {
  stroke: string;
  fill: string;
  text: string;
}
