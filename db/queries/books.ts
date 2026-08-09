import { and, asc, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { getDb } from "../client";
import {
  authors,
  books,
  booksToShelves,
  booksToTags,
  notes,
  readingSessions,
  shelves,
  tags,
} from "../schema";
import {
  furthestPages,
  selectBooksWithAuthor,
  shelvesForBook,
  tagsForBook,
  timestamp,
  toSummaries,
} from "../support";
import type { BookDetail, BookSummary } from "../types";
import { slugify, uniqueSlug } from "@/lib/slug";

export type BookSort = "recent" | "title" | "author" | "rating";

export type BookFilter = {
  status?: string;
  authorId?: number;
  shelfSlug?: string;
  tagSlug?: string;
  query?: string;
  sort?: BookSort;
  limit?: number;
};

export type BookInput = {
  title: string;
  authorId: number;
  status: string;
  rating: number | null;
  pageCount: number | null;
  summary: string | null;
};

function orderFor(sort: BookSort) {
  switch (sort) {
    case "title":
      return [asc(books.title)];
    case "author":
      return [asc(authors.name), asc(books.title)];
    case "rating":
      return [sql`${books.rating} is null`, desc(books.rating), asc(books.title)];
    default:
      return [desc(books.addedAt), desc(books.id)];
  }
}

export async function listBooks(filter: BookFilter = {}): Promise<BookSummary[]> {
  const db = getDb();
  const conditions = [];

  if (filter.status) conditions.push(eq(books.status, filter.status));
  if (filter.authorId) conditions.push(eq(books.authorId, filter.authorId));

  if (filter.query) {
    const term = `%${filter.query}%`;
    conditions.push(or(like(books.title, term), like(authors.name, term)));
  }

  if (filter.shelfSlug) {
    conditions.push(
      inArray(
        books.id,
        db
          .select({ id: booksToShelves.bookId })
          .from(booksToShelves)
          .innerJoin(shelves, eq(booksToShelves.shelfId, shelves.id))
          .where(eq(shelves.slug, filter.shelfSlug)),
      ),
    );
  }

  if (filter.tagSlug) {
    conditions.push(
      inArray(
        books.id,
        db
          .select({ id: booksToTags.bookId })
          .from(booksToTags)
          .innerJoin(tags, eq(booksToTags.tagId, tags.id))
          .where(eq(tags.slug, filter.tagSlug)),
      ),
    );
  }

  const query = selectBooksWithAuthor(db)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(...orderFor(filter.sort ?? "recent"));

  const rows = filter.limit ? query.limit(filter.limit).all() : query.all();
  return toSummaries(db, rows);
}

export async function countBooks(filter: BookFilter = {}): Promise<number> {
  const rows = await listBooks(filter);
  return rows.length;
}

export async function getBookById(id: number): Promise<BookSummary | null> {
  const db = getDb();
  const row = selectBooksWithAuthor(db).where(eq(books.id, id)).get();
  if (!row) return null;
  return toSummaries(db, [row])[0];
}

export async function getBookBySlug(slug: string): Promise<BookSummary | null> {
  const db = getDb();
  const row = selectBooksWithAuthor(db).where(eq(books.slug, slug)).get();
  if (!row) return null;
  return toSummaries(db, [row])[0];
}

export async function getBookDetail(slug: string): Promise<BookDetail | null> {
  const db = getDb();
  const row = selectBooksWithAuthor(db).where(eq(books.slug, slug)).get();
  if (!row) return null;

  const { book, author } = row;

  return {
    ...book,
    authorName: author.name,
    authorSlug: author.slug,
    furthestPage: furthestPages(db, [book.id]).get(book.id) ?? 0,
    author,
    notes: db
      .select()
      .from(notes)
      .where(eq(notes.bookId, book.id))
      .orderBy(desc(notes.createdAt), desc(notes.id))
      .all(),
    shelves: shelvesForBook(db, book.id),
    tags: tagsForBook(db, book.id),
    sessions: db
      .select()
      .from(readingSessions)
      .where(eq(readingSessions.bookId, book.id))
      .orderBy(desc(readingSessions.readOn), desc(readingSessions.id))
      .all(),
  };
}

async function slugForTitle(title: string, exceptId?: number) {
  const db = getDb();
  const taken = db
    .select({ slug: books.slug, id: books.id })
    .from(books)
    .all()
    .filter((row) => row.id !== exceptId)
    .map((row) => row.slug);

  return uniqueSlug(slugify(title), taken);
}

export async function createBook(input: BookInput): Promise<BookSummary> {
  const db = getDb();
  const created = db
    .insert(books)
    .values({
      title: input.title,
      slug: await slugForTitle(input.title),
      authorId: input.authorId,
      status: input.status,
      rating: input.rating,
      pageCount: input.pageCount,
      summary: input.summary,
      addedAt: timestamp(),
      finishedAt: input.status === "finished" ? timestamp() : null,
    })
    .returning()
    .get();

  const summary = await getBookById(created.id);
  if (!summary) throw new Error(`book ${created.id} vanished after insert`);
  return summary;
}

export async function updateBook(
  id: number,
  input: BookInput,
): Promise<BookSummary | null> {
  const db = getDb();
  const existing = db.select().from(books).where(eq(books.id, id)).get();
  if (!existing) return null;

  const slug =
    existing.title === input.title
      ? existing.slug
      : await slugForTitle(input.title, id);

  db.update(books)
    .set({
      title: input.title,
      slug,
      authorId: input.authorId,
      status: input.status,
      rating: input.rating,
      pageCount: input.pageCount,
      summary: input.summary,
      finishedAt: finishedAtFor(existing.status, input.status, existing.finishedAt),
    })
    .where(eq(books.id, id))
    .run();

  return getBookById(id);
}

function finishedAtFor(
  previous: string,
  next: string,
  current: string | null,
): string | null {
  if (next !== "finished") return null;
  if (previous === "finished" && current) return current;
  return timestamp();
}

export async function setBookStatus(
  id: number,
  status: string,
): Promise<BookSummary | null> {
  const db = getDb();
  const existing = db.select().from(books).where(eq(books.id, id)).get();
  if (!existing) return null;

  db.update(books)
    .set({
      status,
      finishedAt: finishedAtFor(existing.status, status, existing.finishedAt),
    })
    .where(eq(books.id, id))
    .run();

  return getBookById(id);
}

export async function setBookRating(
  id: number,
  rating: number | null,
): Promise<BookSummary | null> {
  const db = getDb();
  db.update(books).set({ rating }).where(eq(books.id, id)).run();
  return getBookById(id);
}

export async function deleteBook(id: number): Promise<void> {
  getDb().delete(books).where(eq(books.id, id)).run();
}

export async function listRecentBooks(limit = 5): Promise<BookSummary[]> {
  return listBooks({ sort: "recent", limit });
}

export async function listBooksByStatus(
  status: string,
  limit?: number,
): Promise<BookSummary[]> {
  return listBooks({ status, limit });
}
