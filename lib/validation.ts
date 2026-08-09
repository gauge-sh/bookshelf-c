import { MAX_RATING } from "./rating";
import { isDay } from "./dates";
import { isStatus } from "./status";

/**
 * Form parsing. Every helper returns either a value or a message; nothing
 * throws, because the callers are server actions rendering the message back
 * into the form.
 */
export type Valid<T> = { ok: true; value: T };
export type Invalid = { ok: false; error: string };
export type Result<T> = Valid<T> | Invalid;

export function ok<T>(value: T): Valid<T> {
  return { ok: true, value };
}

export function fail(error: string): Invalid {
  return { ok: false, error };
}

export function parseText(
  raw: unknown,
  field: string,
  { max = 200 }: { max?: number } = {},
): Result<string> {
  const value = String(raw ?? "").trim();
  if (value.length === 0) return fail(`${field} is required.`);
  if (value.length > max) return fail(`${field} must be ${max} characters or fewer.`);
  return ok(value);
}

export function parseOptionalText(
  raw: unknown,
  { max = 2000 }: { max?: number } = {},
): Result<string | null> {
  const value = String(raw ?? "").trim();
  if (value.length === 0) return ok(null);
  if (value.length > max) return fail(`That is longer than ${max} characters.`);
  return ok(value);
}

export function parseId(raw: unknown, field = "Selection"): Result<number> {
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) return fail(`${field} is required.`);
  return ok(value);
}

export function parseOptionalCount(
  raw: unknown,
  field: string,
  { max = 100_000 }: { max?: number } = {},
): Result<number | null> {
  const text = String(raw ?? "").trim();
  if (text.length === 0) return ok(null);

  const value = Number(text);
  if (!Number.isInteger(value)) return fail(`${field} must be a whole number.`);
  if (value < 0) return fail(`${field} cannot be negative.`);
  if (value > max) return fail(`${field} looks too large.`);
  return ok(value);
}

export function parseRating(raw: unknown): Result<number | null> {
  const text = String(raw ?? "").trim();
  if (text.length === 0 || text === "0") return ok(null);

  const value = Number(text);
  if (!Number.isInteger(value)) return fail("Rating must be a whole number.");
  if (value < 1 || value > MAX_RATING) {
    return fail(`Rating must be between 1 and ${MAX_RATING}.`);
  }
  return ok(value);
}

export function parseStatus(raw: unknown): Result<string> {
  const value = String(raw ?? "").trim();
  if (!isStatus(value)) return fail("Pick one of the reading statuses.");
  return ok(value);
}

export function parseDay(raw: unknown, field = "Date"): Result<string> {
  const value = String(raw ?? "").trim();
  if (value.length === 0) return fail(`${field} is required.`);
  if (!isDay(value)) return fail(`${field} must look like 2026-07-22.`);
  return ok(value);
}

export function parseYear(raw: unknown): Result<number | null> {
  const text = String(raw ?? "").trim();
  if (text.length === 0) return ok(null);

  const value = Number(text);
  if (!Number.isInteger(value)) return fail("Year must be a whole number.");
  if (value < 1 || value > 2200) return fail("That year does not look right.");
  return ok(value);
}

/** Collects the first failure out of a set of parsed fields. */
export function firstError(results: Result<unknown>[]): string | null {
  for (const result of results) {
    if (!result.ok) return result.error;
  }
  return null;
}
