import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { createAuthor } from "@/db/queries/authors";
import {
  createBook,
  deleteBook,
  getBookBySlug,
  getBookDetail,
  listBooks,
  listRecentBooks,
  setBookRating,
  setBookStatus,
  updateBook,
} from "@/db/queries/books";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("listBooks", () => {
  it("returns every book with its author attached", async () => {
    const books = await listBooks();
    expect(books).toHaveLength(3);
    expect(books.map((book) => book.authorName)).toContain("Ursula K. Le Guin");
  });

  it("filters by status", async () => {
    const reading = await listBooks({ status: "reading" });
    expect(reading.map((book) => book.title)).toEqual(["The Dispossessed"]);
  });

  it("filters by author", async () => {
    const books = await listBooks({ authorId: library.otherAuthorId });
    expect(books.map((book) => book.title)).toEqual(["Piranesi"]);
  });

  it("filters by shelf and by tag", async () => {
    const shelved = await listBooks({ shelfSlug: "winter-reading" });
    expect(shelved.map((book) => book.title)).toEqual(["The Left Hand of Darkness"]);

    const tagged = await listBooks({ tagSlug: "science-fiction" });
    expect(tagged).toHaveLength(2);
  });

  it("matches a free-text query against title and author", async () => {
    expect(await listBooks({ query: "dispossessed" })).toHaveLength(1);
    expect(await listBooks({ query: "clarke" })).toHaveLength(1);
    expect(await listBooks({ query: "nothing here" })).toHaveLength(0);
  });

  it("sorts by title and by author", async () => {
    const byTitle = await listBooks({ sort: "title" });
    expect(byTitle.map((book) => book.title)).toEqual([
      "Piranesi",
      "The Dispossessed",
      "The Left Hand of Darkness",
    ]);

    const byAuthor = await listBooks({ sort: "author" });
    expect(byAuthor[0].authorName).toBe("Susanna Clarke");
  });

  it("puts unrated books last when sorting by rating", async () => {
    const byRating = await listBooks({ sort: "rating" });
    expect(byRating[0].title).toBe("The Left Hand of Darkness");
    expect(byRating.at(-1)?.rating).toBeNull();
  });

  it("honours a limit", async () => {
    expect(await listRecentBooks(2)).toHaveLength(2);
  });
});

describe("progress", () => {
  it("reports the furthest page reached from the sessions", async () => {
    const reading = await listBooks({ status: "reading" });
    expect(reading[0].furthestPage).toBe(96);
  });

  it("is zero for a book with no sessions", async () => {
    const book = await getBookBySlug("piranesi");
    expect(book?.furthestPage).toBe(0);
  });
});

describe("getBookDetail", () => {
  it("gathers notes, shelves, tags and sessions", async () => {
    const detail = await getBookDetail(library.bookSlug);
    expect(detail?.notes).toHaveLength(1);
    expect(detail?.shelves.map((shelf) => shelf.name)).toEqual(["Winter reading"]);
    expect(detail?.tags.map((tag) => tag.name)).toEqual(["science fiction"]);
    expect(detail?.author.country).toBe("United States");
  });

  it("is null for an unknown slug", async () => {
    expect(await getBookDetail("no-such-book")).toBeNull();
  });
});

describe("createBook", () => {
  it("derives a slug from the title", async () => {
    const book = await createBook({
      title: "The Lathe of Heaven",
      authorId: library.authorId,
      status: "want-to-read",
      rating: null,
      pageCount: 184,
      summary: null,
    });

    expect(book.slug).toBe("the-lathe-of-heaven");
  });

  it("does not reuse a slug that is taken", async () => {
    const book = await createBook({
      title: "Piranesi",
      authorId: library.authorId,
      status: "want-to-read",
      rating: null,
      pageCount: null,
      summary: null,
    });

    expect(book.slug).toBe("piranesi-2");
  });

  it("stamps finishedAt only for a finished book", async () => {
    const finished = await createBook({
      title: "Something Finished",
      authorId: library.authorId,
      status: "finished",
      rating: 4,
      pageCount: null,
      summary: null,
    });
    expect(finished.finishedAt).not.toBeNull();

    const queued = await createBook({
      title: "Something Queued",
      authorId: library.authorId,
      status: "want-to-read",
      rating: null,
      pageCount: null,
      summary: null,
    });
    expect(queued.finishedAt).toBeNull();
  });
});

describe("updateBook", () => {
  it("re-slugs on a retitle", async () => {
    const updated = await updateBook(library.secondBookId, {
      title: "The Dispossessed: An Ambiguous Utopia",
      authorId: library.authorId,
      status: "reading",
      rating: null,
      pageCount: 387,
      summary: null,
    });

    expect(updated?.slug).toBe("the-dispossessed-an-ambiguous-utopia");
  });

  it("keeps the slug when the title is unchanged", async () => {
    const updated = await updateBook(library.bookId, {
      title: "The Left Hand of Darkness",
      authorId: library.authorId,
      status: "finished",
      rating: 4,
      pageCount: 304,
      summary: "Reread it.",
    });

    expect(updated?.slug).toBe(library.bookSlug);
    expect(updated?.rating).toBe(4);
  });

  it("is null for a book that is not there", async () => {
    const missing = await updateBook(9999, {
      title: "Ghost",
      authorId: library.authorId,
      status: "reading",
      rating: null,
      pageCount: null,
      summary: null,
    });
    expect(missing).toBeNull();
  });
});

describe("setBookStatus", () => {
  it("stamps finishedAt when a book is finished", async () => {
    const updated = await setBookStatus(library.secondBookId, "finished");
    expect(updated?.finishedAt).not.toBeNull();
  });

  it("clears finishedAt when a book is reopened", async () => {
    const updated = await setBookStatus(library.bookId, "reading");
    expect(updated?.finishedAt).toBeNull();
  });

  it("keeps the original finish date on a no-op update", async () => {
    const before = await getBookBySlug(library.bookSlug);
    const after = await setBookStatus(library.bookId, "finished");
    expect(after?.finishedAt).toBe(before?.finishedAt);
  });
});

describe("setBookRating and deleteBook", () => {
  it("sets and clears a rating", async () => {
    expect((await setBookRating(library.secondBookId, 3))?.rating).toBe(3);
    expect((await setBookRating(library.secondBookId, null))?.rating).toBeNull();
  });

  it("takes the notes and sessions with it", async () => {
    await deleteBook(library.secondBookId);

    expect(await listBooks()).toHaveLength(2);
    expect(await getBookDetail("the-dispossessed")).toBeNull();
  });
});

describe("authors on books", () => {
  it("moves a book to another author", async () => {
    const author = await createAuthor({
      name: "Someone Else",
      bio: null,
      country: null,
      bornIn: null,
    });

    const updated = await updateBook(library.bookId, {
      title: "The Left Hand of Darkness",
      authorId: author.id,
      status: "finished",
      rating: 5,
      pageCount: 304,
      summary: null,
    });

    expect(updated?.authorName).toBe("Someone Else");
  });
});
