import { describe, expect, it } from "vitest";
import {
  fail,
  firstError,
  ok,
  parseDay,
  parseId,
  parseOptionalCount,
  parseOptionalText,
  parseRating,
  parseStatus,
  parseText,
  parseYear,
} from "@/lib/validation";

describe("parseText", () => {
  it("trims and accepts", () => {
    expect(parseText("  Piranesi  ", "Title")).toEqual({ ok: true, value: "Piranesi" });
  });

  it("names the field when it is missing", () => {
    expect(parseText("", "Title")).toEqual({ ok: false, error: "Title is required." });
    expect(parseText(null, "Title").ok).toBe(false);
  });

  it("enforces a maximum length", () => {
    const result = parseText("x".repeat(10), "Title", { max: 5 });
    expect(result).toEqual({
      ok: false,
      error: "Title must be 5 characters or fewer.",
    });
  });
});

describe("parseOptionalText", () => {
  it("turns blank into null", () => {
    expect(parseOptionalText("   ")).toEqual({ ok: true, value: null });
  });

  it("keeps real text", () => {
    expect(parseOptionalText("a note")).toEqual({ ok: true, value: "a note" });
  });

  it("still has a ceiling", () => {
    expect(parseOptionalText("x".repeat(11), { max: 10 }).ok).toBe(false);
  });
});

describe("parseId", () => {
  it("accepts a positive integer", () => {
    expect(parseId("7")).toEqual({ ok: true, value: 7 });
  });

  it("rejects anything else", () => {
    expect(parseId("0").ok).toBe(false);
    expect(parseId("-3").ok).toBe(false);
    expect(parseId("abc").ok).toBe(false);
    expect(parseId(null).ok).toBe(false);
  });
});

describe("parseOptionalCount", () => {
  it("treats blank as unset", () => {
    expect(parseOptionalCount("", "Pages")).toEqual({ ok: true, value: null });
  });

  it("accepts a whole number", () => {
    expect(parseOptionalCount("304", "Pages")).toEqual({ ok: true, value: 304 });
  });

  it("rejects fractions, negatives and nonsense", () => {
    expect(parseOptionalCount("3.5", "Pages").ok).toBe(false);
    expect(parseOptionalCount("-1", "Pages").ok).toBe(false);
    expect(parseOptionalCount("many", "Pages").ok).toBe(false);
  });

  it("rejects absurd numbers", () => {
    expect(parseOptionalCount("5000", "Minutes", { max: 1440 }).ok).toBe(false);
  });
});

describe("parseRating", () => {
  it("accepts one to five", () => {
    expect(parseRating("5")).toEqual({ ok: true, value: 5 });
  });

  it("treats blank and zero as unrated", () => {
    expect(parseRating("")).toEqual({ ok: true, value: null });
    expect(parseRating("0")).toEqual({ ok: true, value: null });
  });

  it("rejects out of range", () => {
    expect(parseRating("6").ok).toBe(false);
    expect(parseRating("-1").ok).toBe(false);
  });
});

describe("parseStatus", () => {
  it("accepts a known status", () => {
    expect(parseStatus("reading")).toEqual({ ok: true, value: "reading" });
  });

  it("rejects an invented one", () => {
    expect(parseStatus("skimming").ok).toBe(false);
  });
});

describe("parseDay", () => {
  it("accepts an ISO day", () => {
    expect(parseDay("2026-07-22")).toEqual({ ok: true, value: "2026-07-22" });
  });

  it("rejects a malformed day and says what it wants", () => {
    expect(parseDay("22/07/2026")).toEqual({
      ok: false,
      error: "Date must look like 2026-07-22.",
    });
  });
});

describe("parseYear", () => {
  it("accepts a plausible year or nothing", () => {
    expect(parseYear("1929")).toEqual({ ok: true, value: 1929 });
    expect(parseYear("")).toEqual({ ok: true, value: null });
  });

  it("rejects an implausible one", () => {
    expect(parseYear("20260").ok).toBe(false);
    expect(parseYear("nineteen").ok).toBe(false);
  });
});

describe("firstError", () => {
  it("reports the first failure only", () => {
    expect(firstError([ok(1), fail("first"), fail("second")])).toBe("first");
  });

  it("is null when everything passed", () => {
    expect(firstError([ok(1), ok("two")])).toBeNull();
  });
});
