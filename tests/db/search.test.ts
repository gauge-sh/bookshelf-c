import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { countMatches, searchLibrary } from "@/db/queries/search";
import { createNote } from "@/db/queries/notes";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("searchLibrary", () => {
  it("matches a title", async () => {
    const hits = await searchLibrary("piranesi");
    expect(hits.map((hit) => hit.title)).toContain("Piranesi");
    expect(hits[0].href).toBe("/books/piranesi");
  });

  it("matches part of a word", async () => {
    expect(await searchLibrary("posses")).toHaveLength(1);
  });

  it("ignores case", async () => {
    expect(await searchLibrary("PIRANESI")).not.toHaveLength(0);
  });

  it("returns books by author name and the author themselves", async () => {
    const hits = await searchLibrary("Clarke");
    const kinds = hits.map((hit) => hit.kind);

    expect(kinds).toContain("book");
    expect(kinds).toContain("author");
  });

  it("matches note bodies", async () => {
    await createNote({
      bookId: library.secondBookId,
      body: "A distinctive phrase about walls.",
      page: null,
    });

    const hits = await searchLibrary("distinctive phrase");
    expect(hits).toHaveLength(1);
    expect(hits[0].kind).toBe("note");
    expect(hits[0].subtitle).toBe("The Dispossessed");
  });

  it("puts the page number on a note hit that has one", async () => {
    const hits = await searchLibrary("winter setting");
    expect(hits[0].subtitle).toBe("The Left Hand of Darkness, p.48");
  });

  it("is empty for a blank term", async () => {
    expect(await searchLibrary("")).toEqual([]);
    expect(await searchLibrary("   ")).toEqual([]);
  });

  it("is empty when nothing matches", async () => {
    expect(await searchLibrary("zzzzz")).toEqual([]);
  });
});

describe("countMatches", () => {
  it("counts matching books only", async () => {
    expect(await countMatches("le guin")).toBe(2);
    expect(await countMatches("")).toBe(0);
  });
});
