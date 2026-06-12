/** Returns a date string "YYYY-MM-DD" using LOCAL time (no UTC shift) */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Returns today's date as "YYYY-MM-DD" */
export function todayString(): string {
  return toDateString(new Date());
}

/** Parse "YYYY-MM-DD" to a Date (local midnight) */
export function parseDateString(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Calculate current streak (consecutive days up to today with at least one completion) */
export function calcStreak(completions: string[]): number {
  if (!completions.length) return 0;
  const set = new Set(completions);
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (set.has(toDateString(d))) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

/** Get all dates in a given month as "YYYY-MM-DD" strings */
export function getDaysInMonth(year: number, month: number): string[] {
  const days: string[] = [];
  const count = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= count; d++) {
    days.push(toDateString(new Date(year, month, d)));
  }
  return days;
}

/** First weekday (0=Sun) of a given month */
export function getFirstWeekday(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/** Pretty format: "Mon, Apr 13" */
export function formatDisplayDate(dateStr: string): string {
  const d = parseDateString(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Short month + year: "April 2026" */
export function formatMonthYear(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/** Greeting based on time of day */
export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
