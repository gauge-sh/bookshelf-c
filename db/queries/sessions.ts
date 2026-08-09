import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "../client";
import { authors, books, readingSessions } from "../schema";
import { timestamp } from "../support";
import type { ReadingSession, SessionWithBook } from "../types";

export type SessionInput = {
  bookId: number;
  readOn: string;
  startPage: number;
  endPage: number;
  minutes: number | null;
};

function withBookSelect() {
  return {
    session: readingSessions,
    bookTitle: books.title,
    bookSlug: books.slug,
    authorName: authors.name,
  };
}

export async function listSessions(limit = 50): Promise<SessionWithBook[]> {
  const rows = getDb()
    .select(withBookSelect())
    .from(readingSessions)
    .innerJoin(books, eq(readingSessions.bookId, books.id))
    .innerJoin(authors, eq(books.authorId, authors.id))
    .orderBy(desc(readingSessions.readOn), desc(readingSessions.id))
    .limit(limit)
    .all();

  return rows.map((row) => ({
    ...row.session,
    bookTitle: row.bookTitle,
    bookSlug: row.bookSlug,
    authorName: row.authorName,
  }));
}

export async function listSessionsSince(
  isoDate: string,
): Promise<SessionWithBook[]> {
  const rows = getDb()
    .select(withBookSelect())
    .from(readingSessions)
    .innerJoin(books, eq(readingSessions.bookId, books.id))
    .innerJoin(authors, eq(books.authorId, authors.id))
    .where(gte(readingSessions.readOn, isoDate))
    .orderBy(asc(readingSessions.readOn))
    .all();

  return rows.map((row) => ({
    ...row.session,
    bookTitle: row.bookTitle,
    bookSlug: row.bookSlug,
    authorName: row.authorName,
  }));
}

export async function listSessionsForBook(
  bookId: number,
): Promise<ReadingSession[]> {
  return getDb()
    .select()
    .from(readingSessions)
    .where(eq(readingSessions.bookId, bookId))
    .orderBy(desc(readingSessions.readOn), desc(readingSessions.id))
    .all();
}

export async function listSessionDates(): Promise<string[]> {
  return getDb()
    .selectDistinct({ readOn: readingSessions.readOn })
    .from(readingSessions)
    .orderBy(desc(readingSessions.readOn))
    .all()
    .map((row) => row.readOn);
}

export async function createSession(
  input: SessionInput,
): Promise<ReadingSession | null> {
  const existing = getDb()
    .select()
    .from(readingSessions)
    .where(
      and(
        eq(readingSessions.bookId, input.bookId),
        eq(readingSessions.readOn, input.readOn),
        eq(readingSessions.startPage, input.startPage),
      ),
    )
    .get();

  if (existing) return null;

  return getDb()
    .insert(readingSessions)
    .values({ ...input, createdAt: timestamp() })
    .returning()
    .get();
}

export async function deleteSession(id: number): Promise<void> {
  getDb().delete(readingSessions).where(eq(readingSessions.id, id)).run();
}

export async function countSessions(): Promise<number> {
  const row = getDb()
    .select({ total: sql<number>`count(*)` })
    .from(readingSessions)
    .get();
  return Number(row?.total ?? 0);
}

/** The books worth offering first in the log form. */
export async function listLoggableBooks(): Promise<
  { id: number; title: string; authorName: string; status: string }[]
> {
  return getDb()
    .select({
      id: books.id,
      title: books.title,
      authorName: authors.name,
      status: books.status,
    })
    .from(books)
    .innerJoin(authors, eq(books.authorId, authors.id))
    .orderBy(asc(books.status), asc(books.title))
    .all();
}
