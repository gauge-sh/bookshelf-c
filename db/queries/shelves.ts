import { and, asc, eq, sql } from "drizzle-orm";
import { getDb } from "../client";
import { books, booksToShelves, shelves } from "../schema";
import { selectBooksWithAuthor, timestamp, toSummaries } from "../support";
import type { BookSummary, Shelf, ShelfSummary } from "../types";
import { slugify, uniqueSlug } from "@/lib/slug";

export type ShelfInput = {
  name: string;
  description: string | null;
};

export async function listShelves(): Promise<ShelfSummary[]> {
  const rows = getDb()
    .select({
      id: shelves.id,
      name: shelves.name,
      slug: shelves.slug,
      description: shelves.description,
      createdAt: shelves.createdAt,
      bookCount: sql<number>`count(${booksToShelves.bookId})`,
    })
    .from(shelves)
    .leftJoin(booksToShelves, eq(booksToShelves.shelfId, shelves.id))
    .groupBy(shelves.id)
    .orderBy(asc(shelves.name))
    .all();

  return rows.map((row) => ({ ...row, bookCount: Number(row.bookCount ?? 0) }));
}

export async function getShelfBySlug(slug: string): Promise<Shelf | null> {
  return getDb().select().from(shelves).where(eq(shelves.slug, slug)).get() ?? null;
}

export async function listBooksOnShelf(shelfId: number): Promise<BookSummary[]> {
  const db = getDb();
  const rows = selectBooksWithAuthor(db)
    .innerJoin(booksToShelves, eq(booksToShelves.bookId, books.id))
    .where(eq(booksToShelves.shelfId, shelfId))
    .orderBy(asc(books.title))
    .all()
    .map((row) => ({ book: row.book, author: row.author }));

  return toSummaries(db, rows);
}

export async function createShelf(input: ShelfInput): Promise<Shelf> {
  const db = getDb();
  const taken = db
    .select({ slug: shelves.slug })
    .from(shelves)
    .all()
    .map((row) => row.slug);

  return db
    .insert(shelves)
    .values({
      name: input.name,
      slug: uniqueSlug(slugify(input.name), taken),
      description: input.description,
      createdAt: timestamp(),
    })
    .returning()
    .get();
}

export async function updateShelf(
  id: number,
  input: ShelfInput,
): Promise<Shelf | null> {
  return (
    getDb()
      .update(shelves)
      .set({ name: input.name, description: input.description })
      .where(eq(shelves.id, id))
      .returning()
      .get() ?? null
  );
}

export async function deleteShelf(id: number): Promise<void> {
  getDb().delete(shelves).where(eq(shelves.id, id)).run();
}

export async function addBookToShelf(
  bookId: number,
  shelfId: number,
): Promise<void> {
  getDb()
    .insert(booksToShelves)
    .values({ bookId, shelfId, addedAt: timestamp() })
    .onConflictDoNothing()
    .run();
}

export async function removeBookFromShelf(
  bookId: number,
  shelfId: number,
): Promise<void> {
  getDb()
    .delete(booksToShelves)
    .where(
      and(eq(booksToShelves.bookId, bookId), eq(booksToShelves.shelfId, shelfId)),
    )
    .run();
}

/** Shelves the book is not on yet, for the "add to shelf" picker. */
export async function listShelvesWithout(bookId: number): Promise<Shelf[]> {
  const db = getDb();
  const on = db
    .select({ shelfId: booksToShelves.shelfId })
    .from(booksToShelves)
    .where(eq(booksToShelves.bookId, bookId))
    .all()
    .map((row) => row.shelfId);

  return db
    .select()
    .from(shelves)
    .orderBy(asc(shelves.name))
    .all()
    .filter((shelf) => !on.includes(shelf.id));
}
