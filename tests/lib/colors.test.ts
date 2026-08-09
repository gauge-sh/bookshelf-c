import { describe, expect, it } from "vitest";
import { colorFor, isTagColor, TAG_COLORS, tagClasses } from "@/lib/colors";

describe("tagClasses", () => {
  it("gives every known colour a full set of classes", () => {
    for (const color of TAG_COLORS) {
      const classes = tagClasses(color);
      expect(classes).toContain("bg-");
      expect(classes).toContain("text-");
      expect(classes).toContain("ring-");
    }
  });

  it("falls back to slate for an unknown colour", () => {
    expect(tagClasses("chartreuse")).toBe(tagClasses("slate"));
  });
});

describe("isTagColor", () => {
  it("recognises the palette", () => {
    expect(isTagColor("indigo")).toBe(true);
    expect(isTagColor("chartreuse")).toBe(false);
  });
});

describe("colorFor", () => {
  it("is stable for the same input", () => {
    expect(colorFor("essays")).toBe(colorFor("essays"));
  });

  it("always picks a real colour", () => {
    for (const name of ["essays", "fantasy", "politics", ""]) {
      expect(isTagColor(colorFor(name))).toBe(true);
    }
  });
});
