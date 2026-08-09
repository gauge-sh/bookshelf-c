import { describe, expect, it } from "vitest";
import {
  currentDay,
  dayRange,
  daysBetween,
  formatDate,
  formatMonth,
  isDay,
  monthOf,
  relativeDay,
  shiftDay,
  toDay,
} from "@/lib/dates";

describe("toDay", () => {
  it("trims a timestamp down to the date", () => {
    expect(toDay("2026-07-22T09:00:00.000Z")).toBe("2026-07-22");
    expect(toDay("2026-07-22")).toBe("2026-07-22");
  });
});

describe("isDay", () => {
  it("accepts real calendar days", () => {
    expect(isDay("2026-07-22")).toBe(true);
    expect(isDay("2024-02-29")).toBe(true);
  });

  it("rejects malformed or impossible days", () => {
    expect(isDay("2026-7-2")).toBe(false);
    expect(isDay("2026-13-01")).toBe(false);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("yesterday")).toBe(false);
  });
});

describe("formatDate", () => {
  it("writes the day out", () => {
    expect(formatDate("2026-07-22")).toBe("22 July 2026");
    expect(formatDate("2026-01-05T09:00:00.000Z")).toBe("5 January 2026");
  });

  it("has a placeholder for nothing", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("")).toBe("—");
  });

  it("passes through anything it cannot read", () => {
    expect(formatDate("someday")).toBe("someday");
  });
});

describe("formatMonth", () => {
  it("names the month", () => {
    expect(formatMonth("2026-07")).toBe("July 2026");
  });

  it("passes through a month it cannot name", () => {
    expect(formatMonth("2026-19")).toBe("2026-19");
  });
});

describe("daysBetween", () => {
  it("counts forwards and backwards", () => {
    expect(daysBetween("2026-07-20", "2026-07-22")).toBe(2);
    expect(daysBetween("2026-07-22", "2026-07-20")).toBe(-2);
    expect(daysBetween("2026-07-22", "2026-07-22")).toBe(0);
  });

  it("crosses a month boundary", () => {
    expect(daysBetween("2026-06-30", "2026-07-01")).toBe(1);
  });
});

describe("shiftDay", () => {
  it("moves by whole days", () => {
    expect(shiftDay("2026-07-22", 1)).toBe("2026-07-23");
    expect(shiftDay("2026-07-01", -1)).toBe("2026-06-30");
  });
});

describe("dayRange", () => {
  it("is inclusive at both ends", () => {
    expect(dayRange("2026-07-20", "2026-07-22")).toEqual([
      "2026-07-20",
      "2026-07-21",
      "2026-07-22",
    ]);
  });

  it("is empty when the range runs backwards", () => {
    expect(dayRange("2026-07-22", "2026-07-20")).toEqual([]);
  });
});

describe("relativeDay", () => {
  const today = "2026-07-22";

  it("names the recent past", () => {
    expect(relativeDay("2026-07-22", today)).toBe("today");
    expect(relativeDay("2026-07-21", today)).toBe("yesterday");
    expect(relativeDay("2026-07-19", today)).toBe("3 days ago");
  });

  it("falls back to a date once it stops helping", () => {
    expect(relativeDay("2026-05-01", today)).toBe("1 May 2026");
  });

  it("handles the future too", () => {
    expect(relativeDay("2026-07-23", today)).toBe("tomorrow");
    expect(relativeDay("2026-07-25", today)).toBe("in 3 days");
  });
});

describe("monthOf and currentDay", () => {
  it("takes the month off a date", () => {
    expect(monthOf("2026-07-22")).toBe("2026-07");
  });

  it("formats the given instant as a day", () => {
    expect(currentDay(new Date("2026-07-22T23:30:00Z"))).toBe("2026-07-22");
  });
});
