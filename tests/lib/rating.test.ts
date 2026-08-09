import { describe, expect, it } from "vitest";
import {
  averageRating,
  clampRating,
  ratingHistogram,
  ratingLabel,
  stars,
} from "@/lib/rating";

describe("clampRating", () => {
  it("keeps a rating in range", () => {
    expect(clampRating(3)).toBe(3);
    expect(clampRating(9)).toBe(5);
    expect(clampRating(-2)).toBe(0);
  });

  it("rounds a fractional rating", () => {
    expect(clampRating(3.4)).toBe(3);
    expect(clampRating(3.6)).toBe(4);
  });

  it("has nothing to say about a missing rating", () => {
    expect(clampRating(null)).toBeNull();
    expect(clampRating(undefined)).toBeNull();
    expect(clampRating(Number.NaN)).toBeNull();
  });
});

describe("stars", () => {
  it("fills and empties to five", () => {
    expect(stars(4)).toBe("★★★★☆");
    expect(stars(0)).toBe("☆☆☆☆☆");
    expect(stars(null)).toBe("☆☆☆☆☆");
  });
});

describe("averageRating", () => {
  it("averages the rated books to one decimal", () => {
    expect(averageRating([5, 4, 4])).toBe(4.3);
  });

  it("ignores unrated books", () => {
    expect(averageRating([5, null, undefined, 3])).toBe(4);
  });

  it("is null when nothing is rated", () => {
    expect(averageRating([])).toBeNull();
    expect(averageRating([null, null])).toBeNull();
  });
});

describe("ratingHistogram", () => {
  it("always returns five buckets, highest first", () => {
    const buckets = ratingHistogram([5, 5, 3]);
    expect(buckets).toHaveLength(5);
    expect(buckets[0]).toEqual({ rating: 5, count: 2 });
    expect(buckets[2]).toEqual({ rating: 3, count: 1 });
    expect(buckets[4]).toEqual({ rating: 1, count: 0 });
  });
});

describe("ratingLabel", () => {
  it("reads out of five", () => {
    expect(ratingLabel(4)).toBe("4 of 5");
    expect(ratingLabel(null)).toBe("Unrated");
  });
});
