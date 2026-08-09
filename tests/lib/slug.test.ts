import { describe, expect, it } from "vitest";
import { isSlug, slugify, uniqueSlug } from "@/lib/slug";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("The Left Hand of Darkness")).toBe("the-left-hand-of-darkness");
  });

  it("drops apostrophes rather than turning them into hyphens", () => {
    expect(slugify("If on a winter's night a traveler")).toBe(
      "if-on-a-winters-night-a-traveler",
    );
    expect(slugify("If on a winter’s night")).toBe("if-on-a-winters-night");
  });

  it("strips accents", () => {
    expect(slugify("Émile Zola")).toBe("emile-zola");
  });

  it("collapses runs of punctuation", () => {
    expect(slugify("Jonathan Strange & Mr Norrell")).toBe(
      "jonathan-strange-mr-norrell",
    );
    expect(slugify("  spaced   out  ")).toBe("spaced-out");
  });

  it("never leaves a leading or trailing hyphen", () => {
    expect(slugify("!!! hello !!!")).toBe("hello");
    expect(slugify("...")).toBe("");
  });

  it("caps the length without leaving a dangling hyphen", () => {
    const slug = slugify(`${"a".repeat(78)} tail`);
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("uniqueSlug", () => {
  it("returns the base when it is free", () => {
    expect(uniqueSlug("piranesi", [])).toBe("piranesi");
  });

  it("counts up past every taken variant", () => {
    expect(uniqueSlug("piranesi", ["piranesi"])).toBe("piranesi-2");
    expect(uniqueSlug("piranesi", ["piranesi", "piranesi-2"])).toBe("piranesi-3");
  });

  it("ignores gaps in the taken list", () => {
    expect(uniqueSlug("piranesi", ["piranesi", "piranesi-3"])).toBe("piranesi-2");
  });

  it("falls back to a usable slug when the base is empty", () => {
    expect(uniqueSlug("", [])).toBe("item");
    expect(uniqueSlug("", ["item"])).toBe("item-2");
  });
});

describe("isSlug", () => {
  it("accepts what slugify produces", () => {
    expect(isSlug("the-order-of-time")).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isSlug("The Order of Time")).toBe(false);
    expect(isSlug("")).toBe(false);
    expect(isSlug("trailing-")).toBe(false);
  });
});
