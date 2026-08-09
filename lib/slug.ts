/**
 * Slugs are only used for readable URLs, so the rules are deliberately dull:
 * lower case, ASCII-ish, single hyphens, no leading or trailing punctuation.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/**
 * Appends `-2`, `-3`, … until the slug is free. An empty base becomes "item"
 * so a title of only punctuation still gets a usable URL.
 */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const root = base || "item";

  if (!used.has(root)) return root;

  let suffix = 2;
  while (used.has(`${root}-${suffix}`)) suffix += 1;
  return `${root}-${suffix}`;
}

/** True when the string is already in the shape `slugify` would produce. */
export function isSlug(value: string): boolean {
  return value.length > 0 && value === slugify(value);
}
