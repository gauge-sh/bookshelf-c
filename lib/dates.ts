const MS_PER_DAY = 86_400_000;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** `2026-07-22T09:00:00.000Z` -> `2026-07-22`. Also accepts a bare date. */
export function toDay(value: string): string {
  return value.slice(0, 10);
}

export function isDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && toDay(date.toISOString()) === value;
}

/** `2026-07-22` -> `22 July 2026`. Unparseable input is returned unchanged. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const day = toDay(value);
  if (!isDay(day)) return value;

  const [year, month, date] = day.split("-");
  return `${Number(date)} ${MONTH_NAMES[Number(month) - 1]} ${year}`;
}

/** `2026-07` -> `July 2026`. */
export function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  const name = MONTH_NAMES[Number(month) - 1];
  return name ? `${name} ${year}` : value;
}

export function monthOf(value: string): string {
  return value.slice(0, 7);
}

export function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${toDay(from)}T00:00:00Z`);
  const end = Date.parse(`${toDay(to)}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.round((end - start) / MS_PER_DAY);
}

/**
 * "today", "yesterday", "3 days ago", then falls back to the plain date once
 * it stops being useful.
 */
export function relativeDay(value: string, today: string): string {
  const diff = daysBetween(value, today);
  if (diff === 0) return "today";
  if (diff === 1) return "yesterday";
  if (diff > 1 && diff < 30) return `${diff} days ago`;
  if (diff === -1) return "tomorrow";
  if (diff < -1 && diff > -30) return `in ${Math.abs(diff)} days`;
  return formatDate(value);
}

export function shiftDay(day: string, delta: number): string {
  const base = Date.parse(`${toDay(day)}T00:00:00Z`);
  if (Number.isNaN(base)) return day;
  return new Date(base + delta * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Every day from `from` to `to`, inclusive, oldest first. */
export function dayRange(from: string, to: string): string[] {
  const span = daysBetween(from, to);
  if (span < 0) return [];
  return Array.from({ length: span + 1 }, (_, index) => shiftDay(from, index));
}

export function currentDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}
