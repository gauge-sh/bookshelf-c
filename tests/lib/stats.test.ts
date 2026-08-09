import { describe, expect, it } from "vitest";
import {
  busiestDay,
  currentStreak,
  dailyAverage,
  fillDays,
  longestStreak,
  toBarHeights,
  totalsByDay,
  totalsByMonth,
} from "@/lib/stats";

const entries = [
  { readOn: "2026-07-20", startPage: 1, endPage: 41, minutes: 40 },
  { readOn: "2026-07-20", startPage: 41, endPage: 61, minutes: 20 },
  { readOn: "2026-07-22", startPage: 61, endPage: 101, minutes: null },
  { readOn: "2026-06-30", startPage: 1, endPage: 11, minutes: 15 },
];

describe("totalsByDay", () => {
  it("folds each day together, oldest first", () => {
    expect(totalsByDay(entries)).toEqual([
      { day: "2026-06-30", pages: 10, minutes: 15 },
      { day: "2026-07-20", pages: 60, minutes: 60 },
      { day: "2026-07-22", pages: 40, minutes: 0 },
    ]);
  });

  it("is empty for no entries", () => {
    expect(totalsByDay([])).toEqual([]);
  });
});

describe("totalsByMonth", () => {
  it("counts sessions as well as pages", () => {
    expect(totalsByMonth(entries)).toEqual([
      { month: "2026-06", pages: 10, minutes: 15, sessions: 1 },
      { month: "2026-07", pages: 100, minutes: 60, sessions: 3 },
    ]);
  });
});

describe("currentStreak", () => {
  it("counts back from today", () => {
    expect(
      currentStreak(["2026-07-22", "2026-07-21", "2026-07-20"], "2026-07-22"),
    ).toBe(3);
  });

  it("still counts when today has not been logged yet", () => {
    expect(currentStreak(["2026-07-21", "2026-07-20"], "2026-07-22")).toBe(2);
  });

  it("is broken by a two-day gap", () => {
    expect(currentStreak(["2026-07-20", "2026-07-19"], "2026-07-22")).toBe(0);
  });

  it("is zero with nothing logged", () => {
    expect(currentStreak([], "2026-07-22")).toBe(0);
  });
});

describe("longestStreak", () => {
  it("finds the longest run anywhere in the history", () => {
    expect(
      longestStreak([
        "2026-07-01",
        "2026-07-02",
        "2026-07-03",
        "2026-07-10",
        "2026-07-11",
      ]),
    ).toBe(3);
  });

  it("ignores duplicate days", () => {
    expect(longestStreak(["2026-07-01", "2026-07-01"])).toBe(1);
  });

  it("is zero for no days", () => {
    expect(longestStreak([])).toBe(0);
  });
});

describe("dailyAverage", () => {
  it("divides by the whole window, not just the days read", () => {
    expect(dailyAverage(entries, "2026-07-20", "2026-07-22")).toBe(36.7);
  });

  it("is zero for an impossible window", () => {
    expect(dailyAverage(entries, "2026-07-22", "2026-07-20")).toBe(0);
  });
});

describe("fillDays", () => {
  it("puts an empty day in every gap", () => {
    const filled = fillDays(totalsByDay(entries), "2026-07-20", "2026-07-22");
    expect(filled).toHaveLength(3);
    expect(filled[1]).toEqual({ day: "2026-07-21", pages: 0, minutes: 0 });
  });
});

describe("busiestDay", () => {
  it("picks the day with the most pages", () => {
    expect(busiestDay(totalsByDay(entries))?.day).toBe("2026-07-20");
  });

  it("is null with nothing to compare", () => {
    expect(busiestDay([])).toBeNull();
  });
});

describe("toBarHeights", () => {
  it("scales against the tallest bar", () => {
    expect(toBarHeights([10, 5, 0])).toEqual([100, 50, 0]);
  });

  it("flattens when everything is zero", () => {
    expect(toBarHeights([0, 0])).toEqual([0, 0]);
    expect(toBarHeights([])).toEqual([]);
  });
});
