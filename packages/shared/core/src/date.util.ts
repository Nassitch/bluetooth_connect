import { DATE_PERIOD_MONTH_SPANS } from './date-period.constant';
import { DatePeriod } from './date-period.enum';
import { DateRange } from './date-range.interface';
import { DURATION_OVERDUE_PREFIX, DURATION_UNIT_LABELS } from './duration.constant';
import { DurationParts, DurationUnitLabel } from './duration.type';

export class DateUtil {
  private static readonly MILLISECONDS_PER_SECOND: number = 1000;
  private static readonly SECONDS_PER_MINUTE: number = 60;
  private static readonly MINUTES_PER_HOUR: number = 60;
  private static readonly HOURS_PER_DAY: number = 24;
  public static readonly PARIS_TIME_ZONE: string = 'Europe/Paris';
  private static readonly FRENCH_DATE_TIME_FORMAT: Intl.DateTimeFormat = new Intl.DateTimeFormat(
    'fr-FR',
    { timeZone: DateUtil.PARIS_TIME_ZONE, dateStyle: 'short', timeStyle: 'short' },
  );
  private static readonly PARIS_ISO_DAY_FORMAT: Intl.DateTimeFormat = new Intl.DateTimeFormat(
    'en-CA',
    { timeZone: DateUtil.PARIS_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' },
  );

  public static formatDateTimeLog(date?: Date): string {
    const targetDate: Date = date || new Date();

    const day: string = targetDate.getDate().toString().padStart(2, '0');
    const month: string = (targetDate.getMonth() + 1).toString().padStart(2, '0');
    const year: number = targetDate.getFullYear();

    const hours: string = targetDate.getHours().toString().padStart(2, '0');
    const minutes: string = targetDate.getMinutes().toString().padStart(2, '0');
    const seconds: string = targetDate.getSeconds().toString().padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }

  public static formatDateTime(date?: Date): string {
    const targetDate: Date = date || new Date();

    const day: string = targetDate.getDate().toString().padStart(2, '0');
    const month: string = (targetDate.getMonth() + 1).toString().padStart(2, '0');
    const year: number = targetDate.getFullYear();

    return `${day}/${month}/${year}`;
  }

  public static getExpirationTimestamp(minutes: number): number {
    return (
      DateUtil.getDurationSecondsFloor(Date.now()) +
      DateUtil.getExpirationDurationInMinutesSeconds(minutes)
    );
  }

  public static getExpirationDurationInMinutesSeconds(minutes: number): number {
    return minutes * DateUtil.SECONDS_PER_MINUTE;
  }

  public static getExpirationDurationInHoursSeconds(hours: number): number {
    return DateUtil.getExpirationDurationInMinutesSeconds(hours * DateUtil.MINUTES_PER_HOUR);
  }

  public static getExpirationDurationInDaysSeconds(days: number): number {
    return DateUtil.getExpirationDurationInHoursSeconds(days * DateUtil.HOURS_PER_DAY);
  }

  public static getExpirationDurationInSecondsMs(seconds: number): number {
    return seconds * DateUtil.MILLISECONDS_PER_SECOND;
  }

  public static getExpirationDurationMs(minutes: number): number {
    return DateUtil.getExpirationDurationInSecondsMs(
      DateUtil.getExpirationDurationInMinutesSeconds(minutes),
    );
  }

  public static getExpirationDurationInHoursMs(hours: number): number {
    return DateUtil.getExpirationDurationInSecondsMs(
      DateUtil.getExpirationDurationInHoursSeconds(hours),
    );
  }

  public static getExpirationDurationInDaysMs(days: number): number {
    return DateUtil.getExpirationDurationInSecondsMs(
      DateUtil.getExpirationDurationInDaysSeconds(days),
    );
  }

  public static getDurationSeconds(milliseconds: number): number {
    return Math.ceil(milliseconds / DateUtil.MILLISECONDS_PER_SECOND);
  }

  public static getDurationSecondsFloor(milliseconds: number): number {
    return Math.floor(milliseconds / DateUtil.MILLISECONDS_PER_SECOND);
  }

  public static getExpirationDate(minutes: number): Date {
    return DateUtil.getExpirationDateFromMs(DateUtil.getExpirationDurationMs(minutes));
  }

  public static getExpirationDateInHours(hours: number): Date {
    return DateUtil.getExpirationDateFromMs(DateUtil.getExpirationDurationInHoursMs(hours));
  }

  public static getExpirationDateInDays(days: number): Date {
    return DateUtil.getExpirationDateFromMs(DateUtil.getExpirationDurationInDaysMs(days));
  }

  public static getExpirationDateInMonths(months: number): Date {
    const date: Date = new Date();
    date.setMonth(date.getMonth() + months);
    return date;
  }

  public static getExpirationDateInYears(years: number): Date {
    const date: Date = new Date();
    date.setFullYear(date.getFullYear() + years);
    return date;
  }

  public static getExpirationDateFromMs(milliseconds: number): Date {
    return new Date(Date.now() + milliseconds);
  }

  public static formatYearMonth(date: Date = new Date()): { year: string; month: string } {
    const year: string = date.getFullYear().toString();
    const month: string = String(date.getMonth() + 1).padStart(2, '0');

    return { year, month };
  }

  public static getMaxBirthDate(minAge: number = 18): Date {
    const date: Date = new Date();
    date.setFullYear(date.getFullYear() - minAge);
    return date;
  }

  public static isOfMinimumAge(birthDate: string | Date, minAge: number = 18): boolean {
    const date: Date = birthDate instanceof Date ? birthDate : new Date(birthDate);
    if (isNaN(date.getTime())) {
      return false;
    }
    return date.getTime() <= DateUtil.getMaxBirthDate(minAge).getTime();
  }

  public static toIsoDay(date: string | Date = new Date()): string {
    return new Date(date).toISOString().split('T')[0];
  }

  public static toParisIsoDay(date: string | Date = new Date()): string {
    return DateUtil.PARIS_ISO_DAY_FORMAT.format(new Date(date));
  }

  public static parseIsoDate(value?: string): Date | null {
    if (!value) {
      return null;
    }

    const parsed: Date = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  public static latest(...dates: (Date | null | undefined)[]): Date | null {
    return dates.reduce<Date | null>(
      (latest: Date | null, date: Date | null | undefined): Date | null =>
        date && (!latest || date.getTime() > latest.getTime()) ? date : latest,
      null,
    );
  }

  public static getPeriodRange(period: DatePeriod, isoDay: string): DateRange {
    const [year, month, day]: number[] = isoDay.split('-').map(Number);
    const monthIndex: number = month - 1;

    if (period === DatePeriod.DAY) {
      return {
        start: new Date(Date.UTC(year, monthIndex, day)),
        end: new Date(Date.UTC(year, monthIndex, day + 1)),
      };
    }

    const span: number = DATE_PERIOD_MONTH_SPANS[period];
    const startMonth: number = monthIndex - (monthIndex % span);

    return {
      start: new Date(Date.UTC(year, startMonth, 1)),
      end: new Date(Date.UTC(year, startMonth + span, 1)),
    };
  }

  public static formatFrenchDateTime(date: Date): string {
    return DateUtil.FRENCH_DATE_TIME_FORMAT.format(date);
  }

  public static getMinutesFromHours(hours: number): number {
    return hours * DateUtil.MINUTES_PER_HOUR;
  }

  public static getMinutesFromDays(days: number): number {
    return DateUtil.getMinutesFromHours(days * DateUtil.HOURS_PER_DAY);
  }

  public static addMinutes(date: Date, minutes: number): Date {
    return new Date(date.getTime() + DateUtil.getExpirationDurationMs(minutes));
  }

  public static floorToMinutes(date: Date, minutes: number): Date {
    const intervalMs: number = DateUtil.getExpirationDurationMs(minutes);
    return new Date(Math.floor(date.getTime() / intervalMs) * intervalMs);
  }

  public static getMinutesBetween(from: Date, to: Date): number {
    return Math.round((to.getTime() - from.getTime()) / DateUtil.getExpirationDurationMs(1));
  }

  public static getDurationParts(minutes: number): DurationParts {
    const minutesPerHour: number = DateUtil.getMinutesFromHours(1);
    const minutesPerDay: number = DateUtil.getMinutesFromDays(1);

    if (minutes >= minutesPerDay) {
      return { value: Math.floor(minutes / minutesPerDay), unit: 'day' };
    }

    if (minutes >= minutesPerHour) {
      return { value: Math.floor(minutes / minutesPerHour), unit: 'hour' };
    }

    return { value: Math.floor(minutes), unit: 'minute' };
  }

  public static formatDuration(minutes: number): string {
    const { value, unit }: DurationParts = DateUtil.getDurationParts(minutes);
    const label: DurationUnitLabel = DURATION_UNIT_LABELS[unit];

    return `${value} ${value > 1 ? label.plural : label.singular}`;
  }

  public static formatRemainingDuration(minutes: number): string {
    const duration: string = DateUtil.formatDuration(Math.abs(minutes));

    if (minutes <= 0) {
      return `${DURATION_OVERDUE_PREFIX} ${duration}`;
    }

    const { value, unit }: DurationParts = DateUtil.getDurationParts(minutes);
    const label: DurationUnitLabel = DURATION_UNIT_LABELS[unit];

    return `${duration} ${value > 1 ? label.remainingPlural : label.remainingSingular}`;
  }

  public static formatCerfaDate(dateStr: string): string | null {
    const trimmed: string = dateStr.trim();

    const isoMatch: RegExpExecArray | null = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
      return `${isoMatch[3]}${isoMatch[2]}${isoMatch[1]}`;
    }

    const frenchMatch: RegExpExecArray | null = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(trimmed);
    if (frenchMatch) {
      return `${frenchMatch[1]}${frenchMatch[2]}${frenchMatch[3]}`;
    }

    const compactMatch: RegExpExecArray | null = /^(\d{2})(\d{2})(\d{4})$/.exec(trimmed);
    if (compactMatch) {
      return `${compactMatch[1]}${compactMatch[2]}${compactMatch[3]}`;
    }

    return null;
  }
}
