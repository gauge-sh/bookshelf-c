import { describe, expect, it } from "vitest";
import { NAV_LINKS, routes } from "@/lib/routes";

describe("routes", () => {
  it("builds the collection paths", () => {
    expect(routes.books()).toBe("/books");
    expect(routes.books("?status=reading")).toBe("/books?status=reading");
  });

  it("builds the record paths from slugs", () => {
    expect(routes.book("piranesi")).toBe("/books/piranesi");
    expect(routes.editBook("piranesi")).toBe("/books/piranesi/edit");
    expect(routes.author("susanna-clarke")).toBe("/authors/susanna-clarke");
    expect(routes.shelf("winter-reading")).toBe("/shelves/winter-reading");
    expect(routes.tag("science-fiction")).toBe("/tags/science-fiction");
  });

  it("encodes a search term", () => {
    expect(routes.search("le guin")).toBe("/search?q=le%20guin");
    expect(routes.search()).toBe("/search");
  });
});

describe("NAV_LINKS", () => {
  it("points at real routes", () => {
    const known = [
      routes.books(),
      routes.authors(),
      routes.shelves(),
      routes.tags(),
      routes.sessions(),
      routes.stats(),
      routes.search(),
    ];

    for (const link of NAV_LINKS) {
      expect(known).toContain(link.href);
      expect(link.label).toBeTruthy();
    }
  });
});
