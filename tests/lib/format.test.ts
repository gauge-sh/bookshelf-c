import { describe, expect, it } from "vitest";
import {
  formatCount,
  formatMinutes,
  humanize,
  initials,
  joinList,
  percent,
  pluralize,
  truncate,
} from "@/lib/format";

describe("pluralize", () => {
  it("agrees with the count", () => {
    expect(pluralize(1, "book")).toBe("1 book");
    expect(pluralize(3, "book")).toBe("3 books");
    expect(pluralize(0, "book")).toBe("0 books");
  });

  it("takes an irregular plural", () => {
    expect(pluralize(2, "shelf", "shelves")).toBe("2 shelves");
  });
});

describe("truncate", () => {
  it("leaves short text alone", () => {
    expect(truncate("Piranesi", 20)).toBe("Piranesi");
  });

  it("cuts with an ellipsis and no trailing space", () => {
    expect(truncate("The Left Hand of Darkness", 10)).toBe("The Left…");
  });

  it("handles a zero limit", () => {
    expect(truncate("anything", 0)).toBe("");
  });
});

describe("formatCount", () => {
  it("groups thousands", () => {
    expect(formatCount(1234)).toBe("1,234");
    expect(formatCount(7)).toBe("7");
  });
});

describe("formatMinutes", () => {
  it("splits into hours and minutes", () => {
    expect(formatMinutes(95)).toBe("1h 35m");
    expect(formatMinutes(120)).toBe("2h");
    expect(formatMinutes(40)).toBe("40m");
  });

  it("has a placeholder for no time", () => {
    expect(formatMinutes(0)).toBe("—");
    expect(formatMinutes(null)).toBe("—");
  });
});

describe("initials", () => {
  it("takes the first two words", () => {
    expect(initials("Ursula K. Le Guin")).toBe("UK");
    expect(initials("Piranesi")).toBe("P");
    expect(initials("")).toBe("");
  });
});

describe("joinList", () => {
  it("reads as a sentence", () => {
    expect(joinList(["a"])).toBe("a");
    expect(joinList(["a", "b"])).toBe("a and b");
    expect(joinList(["a", "b", "c"])).toBe("a, b and c");
    expect(joinList([])).toBe("");
  });
});

describe("percent and humanize", () => {
  it("formats a percentage", () => {
    expect(percent(47)).toBe("47%");
    expect(percent(null)).toBe("—");
  });

  it("turns a slug back into words", () => {
    expect(humanize("want-to-read")).toBe("Want to read");
    expect(humanize("")).toBe("");
  });
});
