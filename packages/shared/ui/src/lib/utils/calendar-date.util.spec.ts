import {
  formatCalendarDisplay,
  formatCalendarValue,
  locateCalendarCaret,
  maskCalendarInput,
  parseCalendarInput,
} from './calendar-date.util';

describe('maskCalendarInput', () => {
  it('should insert separators while typing digits', () => {
    expect(maskCalendarInput('1', false)).toBe('1');
    expect(maskCalendarInput('12', false)).toBe('12/');
    expect(maskCalendarInput('12/0', false)).toBe('12/0');
    expect(maskCalendarInput('12/03', false)).toBe('12/03/');
    expect(maskCalendarInput('12/03/1990', false)).toBe('12/03/1990');
  });

  it('should drop non digits and extra digits', () => {
    expect(maskCalendarInput('1a2b0319901234', false)).toBe('12/03/1990');
  });

  it('should not append a trailing separator while deleting', () => {
    expect(maskCalendarInput('12/', true)).toBe('12');
    expect(maskCalendarInput('12/03', true)).toBe('12/03');
  });
});

describe('locateCalendarCaret', () => {
  it('should place the caret after the given number of digits', () => {
    expect(locateCalendarCaret('12/03/1990', 0)).toBe(0);
    expect(locateCalendarCaret('12/03/1990', 2)).toBe(2);
    expect(locateCalendarCaret('12/03/1990', 3)).toBe(4);
    expect(locateCalendarCaret('12/03/1990', 8)).toBe(10);
  });
});

describe('parseCalendarInput', () => {
  it('should parse a complete valid date', () => {
    expect(parseCalendarInput('12/03/1990')).toEqual(new Date(1990, 2, 12));
  });

  it('should reject incomplete or impossible dates', () => {
    expect(parseCalendarInput('12/03/19')).toBeNull();
    expect(parseCalendarInput('31/02/2024')).toBeNull();
    expect(parseCalendarInput('12/13/2024')).toBeNull();
    expect(parseCalendarInput('01/01/0050')).toBeNull();
  });
});

describe('formatCalendarDisplay', () => {
  it('should format a date as day/month/year', () => {
    expect(formatCalendarDisplay(new Date(1990, 2, 5))).toBe('05/03/1990');
  });
});

describe('formatCalendarValue', () => {
  it('should format a date as an ISO day', () => {
    expect(formatCalendarValue(new Date(1990, 2, 5))).toBe('1990-03-05');
  });
});
