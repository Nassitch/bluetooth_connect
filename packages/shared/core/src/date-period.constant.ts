import { DatePeriod } from './date-period.enum';
import { MonthSpanPeriod } from './date-period.type';

export const DATE_PERIOD_LABELS: Readonly<Record<DatePeriod, string>> = {
  [DatePeriod.DAY]: 'Jour',
  [DatePeriod.MONTH]: 'Mois',
  [DatePeriod.QUARTER]: 'Trimestre',
  [DatePeriod.SEMESTER]: 'Semestre',
  [DatePeriod.YEAR]: 'Année',
};

export const DATE_PERIOD_MONTH_SPANS: Readonly<Record<MonthSpanPeriod, number>> = {
  [DatePeriod.MONTH]: 1,
  [DatePeriod.QUARTER]: 3,
  [DatePeriod.SEMESTER]: 6,
  [DatePeriod.YEAR]: 12,
};
