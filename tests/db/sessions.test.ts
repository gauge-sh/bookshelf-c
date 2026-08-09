import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { getBookById } from "@/db/queries/books";
import {
  countSessions,
  createSession,
  deleteSession,
  listLoggableBooks,
  listSessionDates,
  listSessions,
  listSessionsForBook,
  listSessionsSince,
} from "@/db/queries/sessions";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("createSession", () => {
  it("records a sitting", async () => {
    const session = await createSession({
      bookId: library.bookId,
      readOn: "2026-07-22",
      startPage: 0,
      endPage: 30,
      minutes: 25,
    });

    expect(session?.endPage).toBe(30);
    expect(await countSessions()).toBe(3);
  });

  it("refuses the same book, day and start page twice", async () => {
    const duplicate = await createSession({
      bookId: library.secondBookId,
      readOn: "2026-07-20",
      startPage: 1,
      endPage: 60,
      minutes: null,
    });

    expect(duplicate).toBeNull();
    expect(await countSessions()).toBe(2);
  });

  it("allows two sittings on the same day from different pages", async () => {
    const second = await createSession({
      bookId: library.secondBookId,
      readOn: "2026-07-20",
      startPage: 96,
      endPage: 120,
      minutes: 20,
    });

    expect(second).not.toBeNull();
  });

  it("moves the book's furthest page", async () => {
    await createSession({
      bookId: library.secondBookId,
      readOn: "2026-07-22",
      startPage: 96,
      endPage: 180,
      minutes: 60,
    });

    const book = await getBookById(library.secondBookId);
    expect(book?.furthestPage).toBe(180);
  });
});

describe("listSessions", () => {
  it("returns newest first with the book attached", async () => {
    const sessions = await listSessions();

    expect(sessions[0].readOn).toBe("2026-07-21");
    expect(sessions[0].bookTitle).toBe("The Dispossessed");
    expect(sessions[0].authorName).toBe("Ursula K. Le Guin");
  });

  it("honours the limit", async () => {
    expect(await listSessions(1)).toHaveLength(1);
  });
});

describe("listSessionsSince", () => {
  it("keeps only the window, oldest first", async () => {
    const since = await listSessionsSince("2026-07-21");
    expect(since).toHaveLength(1);
    expect(since[0].readOn).toBe("2026-07-21");
  });

  it("is empty when the window starts after everything", async () => {
    expect(await listSessionsSince("2027-01-01")).toEqual([]);
  });
});

describe("listSessionsForBook and listSessionDates", () => {
  it("returns one book's sessions", async () => {
    expect(await listSessionsForBook(library.secondBookId)).toHaveLength(2);
    expect(await listSessionsForBook(library.bookId)).toHaveLength(0);
  });

  it("returns distinct days, newest first", async () => {
    await createSession({
      bookId: library.bookId,
      readOn: "2026-07-21",
      startPage: 0,
      endPage: 20,
      minutes: null,
    });

    expect(await listSessionDates()).toEqual(["2026-07-21", "2026-07-20"]);
  });
});

describe("deleteSession", () => {
  it("removes one sitting and rolls the progress back", async () => {
    const sessions = await listSessionsForBook(library.secondBookId);
    await deleteSession(sessions[0].id);

    expect(await countSessions()).toBe(1);
    expect((await getBookById(library.secondBookId))?.furthestPage).toBe(40);
  });
});

describe("listLoggableBooks", () => {
  it("offers every book with its author and status", async () => {
    const books = await listLoggableBooks();

    expect(books).toHaveLength(3);
    expect(books[0]).toMatchObject({ authorName: expect.any(String) });
  });
});
