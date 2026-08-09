import { describe, expect, it } from "vitest";
import {
  excerpt,
  matches,
  normalizeTerm,
  splitOnTerm,
  stripArticle,
  titleCompare,
} from "@/lib/text";

describe("normalizeTerm", () => {
  it("collapses whitespace", () => {
    expect(normalizeTerm("  le   guin ")).toBe("le guin");
    expect(normalizeTerm(null)).toBe("");
  });
});

describe("matches", () => {
  it("is case-insensitive substring matching", () => {
    expect(matches("The Left Hand of Darkness", "left hand")).toBe(true);
    expect(matches("The Left Hand of Darkness", "right")).toBe(false);
  });

  it("never matches on an empty term", () => {
    expect(matches("anything", "  ")).toBe(false);
  });
});

describe("excerpt", () => {
  const body = `${"a".repeat(100)} needle ${"b".repeat(100)}`;

  it("centres the window on the match", () => {
    const result = excerpt(body, "needle", 10);
    expect(result).toContain("needle");
    expect(result.startsWith("…")).toBe(true);
    expect(result.endsWith("…")).toBe(true);
  });

  it("returns short text untouched", () => {
    expect(excerpt("a short note", "note", 60)).toBe("a short note");
  });

  it("falls back to the opening when nothing matches", () => {
    expect(excerpt("a short note", "missing", 60)).toBe("a short note");
  });
});

describe("splitOnTerm", () => {
  it("splits into hits and misses", () => {
    expect(splitOnTerm("Piranesi and Piranesi", "piranesi")).toEqual([
      { text: "Piranesi", hit: true },
      { text: " and ", hit: false },
      { text: "Piranesi", hit: true },
    ]);
  });

  it("keeps the original casing of a hit", () => {
    expect(splitOnTerm("PIRANESI", "piranesi")[0]).toEqual({
      text: "PIRANESI",
      hit: true,
    });
  });

  it("returns one miss for an empty term", () => {
    expect(splitOnTerm("Piranesi", "")).toEqual([{ text: "Piranesi", hit: false }]);
  });
});

describe("stripArticle and titleCompare", () => {
  it("drops a leading article", () => {
    expect(stripArticle("The Dispossessed")).toBe("Dispossessed");
    expect(stripArticle("An Ordinary Day")).toBe("Ordinary Day");
    expect(stripArticle("Theft")).toBe("Theft");
  });

  it("sorts as a shelf would", () => {
    const titles = ["The Dispossessed", "Anathem", "A Wizard of Earthsea"];
    expect([...titles].sort(titleCompare)).toEqual([
      "Anathem",
      "The Dispossessed",
      "A Wizard of Earthsea",
    ]);
  });
});
