import {
  CALENDAR_INPUT_DIGITS,
  CALENDAR_INPUT_PATTERN,
  CALENDAR_INPUT_SEPARATOR,
  CALENDAR_INPUT_SEPARATOR_POSITIONS,
  CALENDAR_NON_DIGIT_PATTERN,
} from '../constants/calendar.constant';

const padTwoDigits = (value: number): string => value.toString().padStart(2, '0');

export const countCalendarDigits = (value: string): number =>
  value.replace(CALENDAR_NON_DIGIT_PATTERN, '').length;

export const maskCalendarInput = (raw: string, isDeleting: boolean): string => {
  const digits: string = raw
    .replace(CALENDAR_NON_DIGIT_PATTERN, '')
    .slice(0, CALENDAR_INPUT_DIGITS);
  const masked: string = Array.from(digits).reduce(
    (text: string, digit: string, index: number): string =>
      CALENDAR_INPUT_SEPARATOR_POSITIONS.includes(index)
        ? `${text}${CALENDAR_INPUT_SEPARATOR}${digit}`
        : `${text}${digit}`,
    ''
  );

  return !isDeleting && CALENDAR_INPUT_SEPARATOR_POSITIONS.includes(digits.length)
    ? `${masked}${CALENDAR_INPUT_SEPARATOR}`
    : masked;
};

export const locateCalendarCaret = (masked: string, digitCount: number): number =>
  digitCount === 0
    ? 0
    : Array.from(masked).findIndex(
        (_: string, index: number): boolean =>
          countCalendarDigits(masked.slice(0, index + 1)) === digitCount
      ) + 1;

export const parseCalendarInput = (text: string): Date | null => {
  const match: RegExpExecArray | null = CALENDAR_INPUT_PATTERN.exec(text);
  if (!match) return null;

  const [day, month, year]: number[] = match.slice(1).map(Number);
  const date: Date = new Date(year, month - 1, day);

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
};

export const formatCalendarDisplay = (date: Date): string =>
  [padTwoDigits(date.getDate()), padTwoDigits(date.getMonth() + 1), date.getFullYear()].join(
    CALENDAR_INPUT_SEPARATOR
  );

export const formatCalendarValue = (date: Date): string =>
  `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`;
