export function pluralize(count: number, singular: string, plural?: string): string {
  const word = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count} ${word}`;
}

export function truncate(value: string, limit: number): string {
  if (limit <= 0) return "";
  if (value.length <= limit) return value;
  return `${value.slice(0, Math.max(0, limit - 1)).trimEnd()}…`;
}

/** `1234` -> `1,234`. */
export function formatCount(value: number): string {
  return Math.round(value).toLocaleString("en-GB");
}

/** `95` -> `1h 35m`, `40` -> `40m`, `0` -> `—`. */
export function formatMinutes(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return "—";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h ${rest}m`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** `["a", "b", "c"]` -> `a, b and c`. */
export function joinList(values: string[]): string {
  if (values.length === 0) return "";
  if (values.length === 1) return values[0];
  return `${values.slice(0, -1).join(", ")} and ${values[values.length - 1]}`;
}

export function percent(value: number | null | undefined): string {
  return value === null || value === undefined ? "—" : `${Math.round(value)}%`;
}

/** Sentence-cases a slug for display when no name is on hand. */
export function humanize(value: string): string {
  const words = value.replace(/[-_]+/g, " ").trim();
  if (words.length === 0) return "";
  return words[0].toUpperCase() + words.slice(1);
}
