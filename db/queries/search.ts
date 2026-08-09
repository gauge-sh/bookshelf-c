import { asc, eq, like, or, sql } from "drizzle-orm";
import { getDb } from "../client";
import { authors, books, notes } from "../schema";
import type { SearchHit } from "../types";

const RESULT_LIMIT = 20;

/**
 * Plain substring matching. The library is small enough that a `like` scan is
 * instant, and it keeps the behaviour obvious: what you type is what is matched.
 */
export async function searchLibrary(term: string): Promise<SearchHit[]> {
  const trimmed = term.trim();
  if (trimmed.length === 0) return [];

  const pattern = `%${trimmed}%`;
  const db = getDb();

  const bookHits = db
    .select({
      id: books.id,
      title: books.title,
      slug: books.slug,
      authorName: authors.name,
    })
    .from(books)
    .innerJoin(authors, eq(books.authorId, authors.id))
    .where(or(like(books.title, pattern), like(authors.name, pattern)))
    .orderBy(asc(books.title))
    .limit(RESULT_LIMIT)
    .all()
    .map(
      (row): SearchHit => ({
        kind: "book",
        id: row.id,
        title: row.title,
        subtitle: row.authorName,
        href: `/books/${row.slug}`,
      }),
    );

  const authorHits = db
    .select({ id: authors.id, name: authors.name, slug: authors.slug })
    .from(authors)
    .where(like(authors.name, pattern))
    .orderBy(asc(authors.name))
    .limit(RESULT_LIMIT)
    .all()
    .map(
      (row): SearchHit => ({
        kind: "author",
        id: row.id,
        title: row.name,
        subtitle: "Author",
        href: `/authors/${row.slug}`,
      }),
    );

  const noteHits = db
    .select({
      id: notes.id,
      body: notes.body,
      page: notes.page,
      title: books.title,
      slug: books.slug,
    })
    .from(notes)
    .innerJoin(books, eq(notes.bookId, books.id))
    .where(like(notes.body, pattern))
    .orderBy(asc(books.title))
    .limit(RESULT_LIMIT)
    .all()
    .map(
      (row): SearchHit => ({
        kind: "note",
        id: row.id,
        title: row.body,
        subtitle: row.page ? `${row.title}, p.${row.page}` : row.title,
        href: `/books/${row.slug}`,
      }),
    );

  return [...bookHits, ...authorHits, ...noteHits];
}

export async function countMatches(term: string): Promise<number> {
  const trimmed = term.trim();
  if (trimmed.length === 0) return 0;

  const pattern = `%${trimmed}%`;
  const row = getDb()
    .select({ total: sql<number>`count(*)` })
    .from(books)
    .innerJoin(authors, eq(books.authorId, authors.id))
    .where(or(like(books.title, pattern), like(authors.name, pattern)))
    .get();

  return Number(row?.total ?? 0);
}
