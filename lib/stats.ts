import { dayRange, daysBetween, monthOf, shiftDay } from "./dates";

export type DatedTotal = { day: string; pages: number; minutes: number };
export type MonthTotal = { month: string; pages: number; minutes: number; sessions: number };

export type Dated = {
  readOn: string;
  startPage: number;
  endPage: number;
  minutes?: number | null;
};

function pages(entry: Dated): number {
  return Math.max(0, entry.endPage - entry.startPage);
}

export function totalsByDay(entries: Dated[]): DatedTotal[] {
  const days = new Map<string, DatedTotal>();

  for (const entry of entries) {
    const current = days.get(entry.readOn) ?? {
      day: entry.readOn,
      pages: 0,
      minutes: 0,
    };
    current.pages += pages(entry);
    current.minutes += entry.minutes ?? 0;
    days.set(entry.readOn, current);
  }

  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export function totalsByMonth(entries: Dated[]): MonthTotal[] {
  const months = new Map<string, MonthTotal>();

  for (const entry of entries) {
    const key = monthOf(entry.readOn);
    const current = months.get(key) ?? {
      month: key,
      pages: 0,
      minutes: 0,
      sessions: 0,
    };
    current.pages += pages(entry);
    current.minutes += entry.minutes ?? 0;
    current.sessions += 1;
    months.set(key, current);
  }

  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month));
}

/**
 * Consecutive days ending today (or yesterday, so an evening reader does not
 * lose the streak before bed).
 */
export function currentStreak(days: string[], today: string): number {
  const seen = new Set(days);
  if (seen.size === 0) return 0;

  let cursor = today;
  if (!seen.has(cursor)) {
    cursor = shiftDay(today, -1);
    if (!seen.has(cursor)) return 0;
  }

  let streak = 0;
  while (seen.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

export function longestStreak(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  if (sorted.length === 0) return 0;

  let best = 1;
  let run = 1;

  for (let index = 1; index < sorted.length; index += 1) {
    if (daysBetween(sorted[index - 1], sorted[index]) === 1) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }

  return best;
}

/** Pages per day across the whole window, including days with nothing logged. */
export function dailyAverage(entries: Dated[], from: string, to: string): number {
  const span = dayRange(from, to).length;
  if (span === 0) return 0;

  const total = entries.reduce((sum, entry) => sum + pages(entry), 0);
  return Math.round((total / span) * 10) / 10;
}

/** Fills gaps so a bar chart has one column per day in the window. */
export function fillDays(totals: DatedTotal[], from: string, to: string): DatedTotal[] {
  const byDay = new Map(totals.map((total) => [total.day, total]));
  return dayRange(from, to).map(
    (day) => byDay.get(day) ?? { day, pages: 0, minutes: 0 },
  );
}

export function busiestDay(totals: DatedTotal[]): DatedTotal | null {
  if (totals.length === 0) return null;
  return totals.reduce((best, total) => (total.pages > best.pages ? total : best));
}

/** Scales values to 0–100 so bars can be sized without a chart library. */
export function toBarHeights(values: number[]): number[] {
  const max = Math.max(0, ...values);
  if (max === 0) return values.map(() => 0);
  return values.map((value) => Math.round((value / max) * 100));
}
