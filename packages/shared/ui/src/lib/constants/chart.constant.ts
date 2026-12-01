import { ChartToneClasses } from '../models/chart-segment.interface';
import { ChartTone } from '../models/chart-tone.type';

export const CHART_PATH_LENGTH: number = 100;

export const CHART_PERCENT_SCALE: number = 100;

export const DONUT_SEGMENT_GAP: number = 0.7;

export const DONUT_CAP_EXTENT: number = 2.1;

export const CHART_TONE_CLASSES: Readonly<Record<ChartTone, ChartToneClasses>> = {
  primary: { stroke: 'stroke-(--primary)', fill: 'bg-(--primary)', text: 'text-(--primary)' },
  green: { stroke: 'stroke-(--green-650)', fill: 'bg-(--green-650)', text: 'text-(--green-650)' },
  blue: { stroke: 'stroke-(--blue-650)', fill: 'bg-(--blue-650)', text: 'text-(--blue-650)' },
  yellow: {
    stroke: 'stroke-(--yellow-650)',
    fill: 'bg-(--yellow-650)',
    text: 'text-(--yellow-650)',
  },
  red: { stroke: 'stroke-(--red-650)', fill: 'bg-(--red-650)', text: 'text-(--red-650)' },
  purple: {
    stroke: 'stroke-(--purple-650)',
    fill: 'bg-(--purple-650)',
    text: 'text-(--purple-650)',
  },
  neutral: { stroke: 'stroke-(--gray-500)', fill: 'bg-(--gray-500)', text: 'text-(--gray-500)' },
};
