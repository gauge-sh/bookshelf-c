import { eq, isNotNull, sql } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { getDb } from "../client";
import {
  authors,
  books,
  notes,
  readingSessions,
  shelves,
  tags,
} from "../schema";
import type {
  LibraryTotals,
  MonthlyTotal,
  RatingCount,
  StatusCount,
} from "../types";

function scalar(value: unknown): number {
  return Number(value ?? 0);
}

export async function libraryTotals(): Promise<LibraryTotals> {
  const db = getDb();

  const count = (table: SQLiteTable) =>
    scalar(db.select({ total: sql<number>`count(*)` }).from(table).get()?.total);

  const reading = db
    .select({
      pages: sql<number>`coalesce(sum(${readingSessions.endPage} - ${readingSessions.startPage}), 0)`,
      minutes: sql<number>`coalesce(sum(${readingSessions.minutes}), 0)`,
    })
    .from(readingSessions)
    .get();

  return {
    books: count(books),
    authors: count(authors),
    notes: count(notes),
    shelves: count(shelves),
    tags: count(tags),
    sessions: count(readingSessions),
    pagesRead: scalar(reading?.pages),
    minutesRead: scalar(reading?.minutes),
  };
}

export async function statusCounts(): Promise<StatusCount[]> {
  return getDb()
    .select({ status: books.status, count: sql<number>`count(*)` })
    .from(books)
    .groupBy(books.status)
    .all()
    .map((row) => ({ status: row.status, count: scalar(row.count) }));
}

export async function ratingCounts(): Promise<RatingCount[]> {
  return getDb()
    .select({ rating: books.rating, count: sql<number>`count(*)` })
    .from(books)
    .where(isNotNull(books.rating))
    .groupBy(books.rating)
    .all()
    .map((row) => ({ rating: scalar(row.rating), count: scalar(row.count) }));
}

export async function monthlyTotals(): Promise<MonthlyTotal[]> {
  return getDb()
    .select({
      month: sql<string>`substr(${readingSessions.readOn}, 1, 7)`,
      pages: sql<number>`coalesce(sum(${readingSessions.endPage} - ${readingSessions.startPage}), 0)`,
      minutes: sql<number>`coalesce(sum(${readingSessions.minutes}), 0)`,
      sessions: sql<number>`count(*)`,
    })
    .from(readingSessions)
    .groupBy(sql`substr(${readingSessions.readOn}, 1, 7)`)
    .orderBy(sql`substr(${readingSessions.readOn}, 1, 7)`)
    .all()
    .map((row) => ({
      month: row.month,
      pages: scalar(row.pages),
      minutes: scalar(row.minutes),
      sessions: scalar(row.sessions),
    }));
}

export async function finishedByMonth(): Promise<{ month: string; count: number }[]> {
  return getDb()
    .select({
      month: sql<string>`substr(${books.finishedAt}, 1, 7)`,
      count: sql<number>`count(*)`,
    })
    .from(books)
    .where(isNotNull(books.finishedAt))
    .groupBy(sql`substr(${books.finishedAt}, 1, 7)`)
    .orderBy(sql`substr(${books.finishedAt}, 1, 7)`)
    .all()
    .map((row) => ({ month: row.month, count: scalar(row.count) }));
}

export async function topAuthorsByFinished(
  limit = 5,
): Promise<{ name: string; slug: string; count: number }[]> {
  return getDb()
    .select({
      name: authors.name,
      slug: authors.slug,
      count: sql<number>`count(*)`,
    })
    .from(books)
    .innerJoin(authors, eq(books.authorId, authors.id))
    .where(eq(books.status, "finished"))
    .groupBy(authors.id)
    .orderBy(sql`count(*) desc`, authors.name)
    .limit(limit)
    .all()
    .map((row) => ({ name: row.name, slug: row.slug, count: scalar(row.count) }));
}

export async function longestBooks(
  limit = 5,
): Promise<{ title: string; slug: string; pageCount: number }[]> {
  return getDb()
    .select({ title: books.title, slug: books.slug, pageCount: books.pageCount })
    .from(books)
    .where(isNotNull(books.pageCount))
    .orderBy(sql`${books.pageCount} desc`)
    .limit(limit)
    .all()
    .map((row) => ({
      title: row.title,
      slug: row.slug,
      pageCount: scalar(row.pageCount),
    }));
}
