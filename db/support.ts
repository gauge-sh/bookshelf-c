import { eq, inArray, sql } from "drizzle-orm";
import type { Connection } from "./client";
import {
  authors,
  books,
  booksToShelves,
  booksToTags,
  readingSessions,
  shelves,
  tags,
} from "./schema";
import type { Author, Book, BookSummary, Shelf, Tag } from "./types";

/**
 * Internal row-shaping helpers shared by the query modules. These are not part
 * of the data-layer surface — nothing outside `db/` imports this file.
 */

export type BookWithAuthorRow = { book: Book; author: Author };

export function selectBooksWithAuthor(conn: Connection) {
  return conn
    .select({ book: books, author: authors })
    .from(books)
    .innerJoin(authors, eq(books.authorId, authors.id));
}

/** Highest logged page per book, for the books named. */
export function furthestPages(
  conn: Connection,
  bookIds: number[],
): Map<number, number> {
  if (bookIds.length === 0) return new Map();

  const rows = conn
    .select({
      bookId: readingSessions.bookId,
      furthest: sql<number>`max(${readingSessions.endPage})`,
    })
    .from(readingSessions)
    .where(inArray(readingSessions.bookId, bookIds))
    .groupBy(readingSessions.bookId)
    .all();

  return new Map(rows.map((row) => [row.bookId, row.furthest ?? 0]));
}

export function toSummaries(
  conn: Connection,
  rows: BookWithAuthorRow[],
): BookSummary[] {
  const furthest = furthestPages(
    conn,
    rows.map((row) => row.book.id),
  );

  return rows.map((row) => ({
    ...row.book,
    authorName: row.author.name,
    authorSlug: row.author.slug,
    furthestPage: furthest.get(row.book.id) ?? 0,
  }));
}

export function shelvesForBook(conn: Connection, bookId: number): Shelf[] {
  return conn
    .select({ shelf: shelves })
    .from(booksToShelves)
    .innerJoin(shelves, eq(booksToShelves.shelfId, shelves.id))
    .where(eq(booksToShelves.bookId, bookId))
    .orderBy(shelves.name)
    .all()
    .map((row) => row.shelf);
}

export function tagsForBook(conn: Connection, bookId: number): Tag[] {
  return conn
    .select({ tag: tags })
    .from(booksToTags)
    .innerJoin(tags, eq(booksToTags.tagId, tags.id))
    .where(eq(booksToTags.bookId, bookId))
    .orderBy(tags.name)
    .all()
    .map((row) => row.tag);
}

/** `2026-07-22T09:00:00.000Z` for anything that needs a fresh timestamp. */
export function timestamp(): string {
  return new Date().toISOString();
}
