import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { createSession } from "@/db/queries/sessions";
import { setBookStatus } from "@/db/queries/books";
import {
  finishedByMonth,
  libraryTotals,
  longestBooks,
  monthlyTotals,
  ratingCounts,
  statusCounts,
  topAuthorsByFinished,
} from "@/db/queries/stats";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("libraryTotals", () => {
  it("counts every table", async () => {
    const totals = await libraryTotals();

    expect(totals).toMatchObject({
      books: 3,
      authors: 2,
      notes: 1,
      shelves: 1,
      tags: 1,
      sessions: 2,
    });
  });

  it("sums pages from the distance covered, not the end page", async () => {
    const totals = await libraryTotals();
    expect(totals.pagesRead).toBe(95);
    expect(totals.minutesRead).toBe(125);
  });

  it("reports zeros on an empty library", async () => {
    stopTestDatabase();
    startTestDatabase();

    const totals = await libraryTotals();
    expect(totals.books).toBe(0);
    expect(totals.pagesRead).toBe(0);
  });
});

describe("statusCounts", () => {
  it("groups the shelf by status", async () => {
    const counts = await statusCounts();
    const byStatus = Object.fromEntries(
      counts.map((entry) => [entry.status, entry.count]),
    );

    expect(byStatus).toEqual({ finished: 1, reading: 1, "want-to-read": 1 });
  });
});

describe("ratingCounts", () => {
  it("counts only the rated books", async () => {
    expect(await ratingCounts()).toEqual([{ rating: 5, count: 1 }]);
  });
});

describe("monthlyTotals", () => {
  it("groups sessions into calendar months", async () => {
    await createSession({
      bookId: library.secondBookId,
      readOn: "2026-06-30",
      startPage: 0,
      endPage: 10,
      minutes: 15,
    });

    const months = await monthlyTotals();
    expect(months).toEqual([
      { month: "2026-06", pages: 10, minutes: 15, sessions: 1 },
      { month: "2026-07", pages: 95, minutes: 125, sessions: 2 },
    ]);
  });
});

describe("finishedByMonth and topAuthorsByFinished", () => {
  it("counts a book in the month it was finished", async () => {
    const months = await finishedByMonth();
    expect(months).toHaveLength(1);
    expect(months[0].count).toBe(1);
  });

  it("ranks authors by finished books", async () => {
    await setBookStatus(library.secondBookId, "finished");

    const top = await topAuthorsByFinished(5);
    expect(top[0]).toMatchObject({ name: "Ursula K. Le Guin", count: 2 });
  });

  it("is empty when nothing is finished", async () => {
    await setBookStatus(library.bookId, "reading");
    expect(await topAuthorsByFinished()).toEqual([]);
  });
});

describe("longestBooks", () => {
  it("orders by page count and skips books without one", async () => {
    const longest = await longestBooks(2);

    expect(longest.map((book) => book.title)).toEqual([
      "The Dispossessed",
      "The Left Hand of Darkness",
    ]);
  });
});
