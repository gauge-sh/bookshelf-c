export const MAX_RATING = 5;

/** `4` -> `★★★★☆`. Out-of-range and missing ratings render as empty stars. */
export function stars(rating: number | null | undefined): string {
  const filled = clampRating(rating) ?? 0;
  return "★".repeat(filled) + "☆".repeat(MAX_RATING - filled);
}

export function clampRating(rating: number | null | undefined): number | null {
  if (rating === null || rating === undefined) return null;
  if (!Number.isFinite(rating)) return null;
  return Math.max(0, Math.min(MAX_RATING, Math.round(rating)));
}

export function averageRating(
  ratings: (number | null | undefined)[],
): number | null {
  const values = ratings
    .map(clampRating)
    .filter((value): value is number => value !== null && value > 0);

  if (values.length === 0) return null;

  const total = values.reduce((sum, value) => sum + value, 0);
  return Math.round((total / values.length) * 10) / 10;
}

/** Counts per star, 1–5, always five entries so the chart has no gaps. */
export function ratingHistogram(
  ratings: (number | null | undefined)[],
): { rating: number; count: number }[] {
  const buckets = new Map<number, number>();
  for (let rating = 1; rating <= MAX_RATING; rating += 1) buckets.set(rating, 0);

  for (const value of ratings) {
    const rating = clampRating(value);
    if (rating === null || rating === 0) continue;
    buckets.set(rating, (buckets.get(rating) ?? 0) + 1);
  }

  return [...buckets.entries()]
    .map(([rating, count]) => ({ rating, count }))
    .sort((a, b) => b.rating - a.rating);
}

export function ratingLabel(rating: number | null | undefined): string {
  const value = clampRating(rating);
  if (value === null || value === 0) return "Unrated";
  return `${value} of ${MAX_RATING}`;
}
