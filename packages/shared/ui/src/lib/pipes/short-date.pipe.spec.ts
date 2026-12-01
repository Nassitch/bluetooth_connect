import { ShortDatePipe } from './short-date.pipe';

describe('ShortDatePipe', () => {
  const pipe: ShortDatePipe = new ShortDatePipe();

  it('should format a date as dd/MM/yyyy', () => {
    expect(pipe.transform(new Date(2026, 9, 5))).toBe('05/10/2026');
  });

  it('should format an ISO string', () => {
    expect(pipe.transform('2026-10-19T08:30:00.000Z')).toBe(
      pipe.transform(new Date('2026-10-19T08:30:00.000Z'))
    );
  });

  it('should return an empty string for missing or invalid values', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('not-a-date')).toBe('');
  });
});
