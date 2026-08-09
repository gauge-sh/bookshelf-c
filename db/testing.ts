import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { createConnection, setConnection, type Connection } from "./client";
import { createAuthor } from "./queries/authors";
import { createBook } from "./queries/books";
import { createNote } from "./queries/notes";
import { createSession } from "./queries/sessions";
import { addBookToShelf, createShelf } from "./queries/shelves";
import { createTag, tagBook } from "./queries/tags";

/**
 * Test support. Every test that touches the query layer gets a private
 * in-memory database with the real migrations applied, so the schema under
 * test is the schema that ships.
 */
export function startTestDatabase(): Connection {
  const connection = createConnection(":memory:");
  migrate(connection, { migrationsFolder: "drizzle" });
  setConnection(connection);
  return connection;
}

export function stopTestDatabase(): void {
  setConnection(null);
}

export type TestLibrary = {
  authorId: number;
  otherAuthorId: number;
  bookId: number;
  bookSlug: string;
  secondBookId: number;
  shelfId: number;
  tagId: number;
};

/** A small, predictable library: two authors, three books, one of everything else. */
export async function seedTestLibrary(): Promise<TestLibrary> {
  const author = await createAuthor({
    name: "Ursula K. Le Guin",
    bio: "Wrote about anthropology as much as about spaceships.",
    country: "United States",
    bornIn: 1929,
  });

  const other = await createAuthor({
    name: "Susanna Clarke",
    bio: null,
    country: "United Kingdom",
    bornIn: 1959,
  });

  const first = await createBook({
    title: "The Left Hand of Darkness",
    authorId: author.id,
    status: "finished",
    rating: 5,
    pageCount: 304,
    summary: "An envoy on a world without fixed gender.",
  });

  const second = await createBook({
    title: "The Dispossessed",
    authorId: author.id,
    status: "reading",
    rating: null,
    pageCount: 387,
    summary: null,
  });

  await createBook({
    title: "Piranesi",
    authorId: other.id,
    status: "want-to-read",
    rating: null,
    pageCount: 245,
    summary: null,
  });

  await createNote({
    bookId: first.id,
    body: "The winter setting does so much work here.",
    page: 48,
  });

  await createSession({
    bookId: second.id,
    readOn: "2026-07-20",
    startPage: 1,
    endPage: 40,
    minutes: 55,
  });

  await createSession({
    bookId: second.id,
    readOn: "2026-07-21",
    startPage: 40,
    endPage: 96,
    minutes: 70,
  });

  const shelf = await createShelf({
    name: "Winter reading",
    description: "Cold books for cold months.",
  });
  await addBookToShelf(first.id, shelf.id);

  const tag = await createTag("science fiction", "indigo");
  await tagBook(first.id, tag.id);
  await tagBook(second.id, tag.id);

  return {
    authorId: author.id,
    otherAuthorId: other.id,
    bookId: first.id,
    bookSlug: first.slug,
    secondBookId: second.id,
    shelfId: shelf.id,
    tagId: tag.id,
  };
}
