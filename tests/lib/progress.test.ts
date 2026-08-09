import { describe, expect, it } from "vitest";
import {
  furthestPage,
  minutesRemaining,
  pagesInSession,
  pagesPerSession,
  pagesRemaining,
  progressPercent,
  readingPace,
  sessionFits,
  sessionsRemaining,
  totalMinutes,
  totalPages,
} from "@/lib/progress";

const sessions = [
  { startPage: 1, endPage: 41, minutes: 40 },
  { startPage: 41, endPage: 101, minutes: 60 },
  { startPage: 101, endPage: 141, minutes: null },
];

describe("pagesInSession", () => {
  it("is the distance covered", () => {
    expect(pagesInSession({ startPage: 10, endPage: 30 })).toBe(20);
  });

  it("never goes negative on a mistyped session", () => {
    expect(pagesInSession({ startPage: 30, endPage: 10 })).toBe(0);
  });
});

describe("totals", () => {
  it("adds up pages and recorded minutes", () => {
    expect(totalPages(sessions)).toBe(140);
    expect(totalMinutes(sessions)).toBe(100);
  });

  it("tracks the furthest page reached", () => {
    expect(furthestPage(sessions)).toBe(141);
    expect(furthestPage([])).toBe(0);
  });
});

describe("progressPercent", () => {
  it("rounds to whole percent", () => {
    expect(progressPercent(141, 300)).toBe(47);
    expect(progressPercent(0, 300)).toBe(0);
  });

  it("clamps past the end of the book", () => {
    expect(progressPercent(400, 300)).toBe(100);
    expect(progressPercent(-10, 300)).toBe(0);
  });

  it("says nothing when there is no page count", () => {
    expect(progressPercent(100, null)).toBeNull();
    expect(progressPercent(100, 0)).toBeNull();
  });
});

describe("pagesRemaining", () => {
  it("counts down to zero and stops", () => {
    expect(pagesRemaining(141, 300)).toBe(159);
    expect(pagesRemaining(400, 300)).toBe(0);
  });

  it("is unknown without a page count", () => {
    expect(pagesRemaining(141, undefined)).toBeNull();
  });
});

describe("pace", () => {
  it("averages pages per session", () => {
    expect(pagesPerSession(sessions)).toBe(46.7);
    expect(pagesPerSession([])).toBe(0);
  });

  it("uses only timed sessions for pages per minute", () => {
    expect(readingPace(sessions)).toBe(1);
  });

  it("has no pace without a timed session", () => {
    expect(readingPace([{ startPage: 1, endPage: 20, minutes: null }])).toBeNull();
    expect(readingPace([])).toBeNull();
  });
});

describe("projections", () => {
  it("estimates the sessions left", () => {
    expect(sessionsRemaining(sessions, 300)).toBe(4);
  });

  it("estimates the minutes left from the recorded pace", () => {
    expect(minutesRemaining(sessions, 300)).toBe(159);
  });

  it("projects nothing when the book is done or unmeasured", () => {
    expect(sessionsRemaining(sessions, 141)).toBeNull();
    expect(minutesRemaining(sessions, null)).toBeNull();
    expect(sessionsRemaining([], 300)).toBeNull();
  });
});

describe("sessionFits", () => {
  it("accepts a session inside the book", () => {
    expect(sessionFits({ startPage: 10, endPage: 40 }, 300)).toBe(true);
  });

  it("rejects backwards or overshooting sessions", () => {
    expect(sessionFits({ startPage: 40, endPage: 10 }, 300)).toBe(false);
    expect(sessionFits({ startPage: 10, endPage: 400 }, 300)).toBe(false);
  });

  it("accepts anything when the book has no page count", () => {
    expect(sessionFits({ startPage: 10, endPage: 4000 }, null)).toBe(true);
  });
});
