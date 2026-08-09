import { isStatus } from "./status";

export const SORTS = ["recent", "title", "author", "rating"] as const;
export type Sort = (typeof SORTS)[number];

export type BookQuery = {
  status: string | null;
  shelf: string | null;
  tag: string | null;
  q: string | null;
  sort: Sort;
};

/** Raw `searchParams` from the App Router, normalised into something usable. */
export type RawParams = Record<string, string | string[] | undefined>;

export function firstValue(raw: string | string[] | undefined): string | null {
  if (Array.isArray(raw)) return raw[0]?.trim() || null;
  const value = raw?.trim();
  return value ? value : null;
}

export function isSort(value: string): value is Sort {
  return (SORTS as readonly string[]).includes(value);
}

export function parseBookQuery(params: RawParams): BookQuery {
  const status = firstValue(params.status);
  const sort = firstValue(params.sort);

  return {
    status: status && isStatus(status) ? status : null,
    shelf: firstValue(params.shelf),
    tag: firstValue(params.tag),
    q: firstValue(params.q),
    sort: sort && isSort(sort) ? sort : "recent",
  };
}

/** Rebuilds the querystring with one filter replaced — used by the filter bar. */
export function withParam(
  query: BookQuery,
  key: "status" | "shelf" | "tag" | "q",
  value: string | null,
): string {
  return toQueryString({ ...query, [key]: value });
}

export function withSort(query: BookQuery, sort: Sort): string {
  return toQueryString({ ...query, sort });
}

export function toQueryString(query: BookQuery): string {
  const params = new URLSearchParams();

  if (query.status) params.set("status", query.status);
  if (query.shelf) params.set("shelf", query.shelf);
  if (query.tag) params.set("tag", query.tag);
  if (query.q) params.set("q", query.q);
  if (query.sort !== "recent") params.set("sort", query.sort);

  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

export function isFiltered(query: BookQuery): boolean {
  return Boolean(query.status || query.shelf || query.tag || query.q);
}

export function describeQuery(query: BookQuery): string {
  const parts: string[] = [];
  if (query.status) parts.push(query.status);
  if (query.shelf) parts.push(`shelf: ${query.shelf}`);
  if (query.tag) parts.push(`tag: ${query.tag}`);
  if (query.q) parts.push(`"${query.q}"`);
  return parts.join(" · ");
}

export const SORT_LABELS: Record<Sort, string> = {
  recent: "Recently added",
  title: "Title",
  author: "Author",
  rating: "Rating",
};
