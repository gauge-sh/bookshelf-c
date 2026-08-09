import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { listBooks } from "@/db/queries/books";
import { libraryTotals } from "@/db/queries/stats";

afterEach(() => {
  stopTestDatabase();
});

describe("startTestDatabase", () => {
  it("applies the real migrations to an empty database", async () => {
    startTestDatabase();

    const totals = await libraryTotals();
    expect(totals.books).toBe(0);
  });

  it("isolates one test from the next", async () => {
    startTestDatabase();
    await seedTestLibrary();
    expect(await listBooks()).toHaveLength(3);

    stopTestDatabase();
    startTestDatabase();
    expect(await listBooks()).toHaveLength(0);
  });
});

describe("seedTestLibrary", () => {
  beforeEach(() => {
    startTestDatabase();
  });

  it("returns the ids the tests need", async () => {
    const library = await seedTestLibrary();

    expect(library.bookSlug).toBe("the-left-hand-of-darkness");
    expect(library.bookId).toBeGreaterThan(0);
    expect(library.shelfId).toBeGreaterThan(0);
  });
});
