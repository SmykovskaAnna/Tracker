import {
  toDateString,
  parseDateString,
  calcStreak,
  getDaysInMonth,
  formatDisplayDate,
  formatMonthYear,
} from '../utils/dateUtils';

describe('toDateString', () => {
  it('returns a string in YYYY-MM-DD format', () => {
    const result = toDateString(new Date());
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('parseDateString', () => {
  it('parses YYYY-MM-DD to local midnight Date', () => {
    const d = parseDateString('2024-03-20');
    expect(d.getFullYear()).toBe(2024);
    expect(d.getMonth()).toBe(2); // March = 2
    expect(d.getDate()).toBe(20);
  });
});

describe('calcStreak', () => {
  it('returns 0 for empty completions', () => {
    expect(calcStreak([])).toBe(0);
  });

  it('returns 1 when only today is completed', () => {
    const today = new Date().toISOString().split('T')[0];
    expect(calcStreak([today])).toBe(1);
  });

  it('returns 0 when last completion was 2 days ago', () => {
    const d = new Date();
    d.setDate(d.getDate() - 2);
    const dateStr = d.toISOString().split('T')[0];
    expect(calcStreak([dateStr])).toBe(0);
  });
});

describe('getDaysInMonth', () => {
  it('returns 31 days for January', () => {
    expect(getDaysInMonth(2024, 0)).toHaveLength(31);
  });

  it('returns 28 days for February in a non-leap year', () => {
    expect(getDaysInMonth(2023, 1)).toHaveLength(28);
  });

  it('returns 29 days for February in a leap year', () => {
    expect(getDaysInMonth(2024, 1)).toHaveLength(29);
  });
});

describe('formatMonthYear', () => {
  it('returns month and year string', () => {
    const result = formatMonthYear(2024, 3);
    expect(result).toContain('2024');
    expect(result).toContain('April');
  });
});
