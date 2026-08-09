/** Helpers for the search page: nothing clever, just readable excerpts. */

export function normalizeTerm(raw: string | null | undefined): string {
  return (raw ?? "").replace(/\s+/g, " ").trim();
}

export function matches(haystack: string, term: string): boolean {
  const needle = normalizeTerm(term).toLowerCase();
  if (needle.length === 0) return false;
  return haystack.toLowerCase().includes(needle);
}

/**
 * A window of text around the first match, so a long note shows the part that
 * actually matched rather than its first line.
 */
export function excerpt(body: string, term: string, radius = 60): string {
  const needle = normalizeTerm(term).toLowerCase();
  const index = needle ? body.toLowerCase().indexOf(needle) : -1;
  if (index === -1) return body.length > radius * 2 ? `${body.slice(0, radius * 2)}…` : body;

  const start = Math.max(0, index - radius);
  const end = Math.min(body.length, index + needle.length + radius);

  return `${start > 0 ? "…" : ""}${body.slice(start, end)}${end < body.length ? "…" : ""}`;
}

/** Splits a string into matched and unmatched runs for highlighting. */
export function splitOnTerm(
  value: string,
  term: string,
): { text: string; hit: boolean }[] {
  const needle = normalizeTerm(term).toLowerCase();
  if (needle.length === 0) return [{ text: value, hit: false }];

  const parts: { text: string; hit: boolean }[] = [];
  const haystack = value.toLowerCase();
  let cursor = 0;

  for (;;) {
    const index = haystack.indexOf(needle, cursor);
    if (index === -1) break;

    if (index > cursor) parts.push({ text: value.slice(cursor, index), hit: false });
    parts.push({ text: value.slice(index, index + needle.length), hit: true });
    cursor = index + needle.length;
  }

  if (cursor < value.length) parts.push({ text: value.slice(cursor), hit: false });
  return parts;
}

export function titleCompare(a: string, b: string): number {
  return stripArticle(a).localeCompare(stripArticle(b));
}

/** "The Dispossessed" sorts under D, the way a shelf would. */
export function stripArticle(value: string): string {
  return value.replace(/^(the|a|an)\s+/i, "").trim();
}
