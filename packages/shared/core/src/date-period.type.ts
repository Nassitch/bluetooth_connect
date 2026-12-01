import { DatePeriod } from './date-period.enum';

export type MonthSpanPeriod = Exclude<DatePeriod, DatePeriod.DAY>;
