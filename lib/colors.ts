/**
 * Tags carry a colour name rather than a class, so the stored value never has
 * to know about the styling. Unknown names fall back to slate.
 */
const TAG_CLASSES: Record<string, string> = {
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  stone: "bg-stone-100 text-stone-700 ring-stone-200",
  sky: "bg-sky-100 text-sky-800 ring-sky-200",
  indigo: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  violet: "bg-violet-100 text-violet-800 ring-violet-200",
  emerald: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  amber: "bg-amber-100 text-amber-900 ring-amber-200",
  rose: "bg-rose-100 text-rose-800 ring-rose-200",
};

export const TAG_COLORS = Object.keys(TAG_CLASSES);

export function tagClasses(color: string): string {
  return TAG_CLASSES[color] ?? TAG_CLASSES.slate;
}

export function isTagColor(value: string): boolean {
  return value in TAG_CLASSES;
}

/** Deterministic colour for anything that did not pick one. */
export function colorFor(value: string): string {
  if (value.length === 0) return "slate";
  let total = 0;
  for (const char of value) total += char.charCodeAt(0);
  return TAG_COLORS[total % TAG_COLORS.length];
}
