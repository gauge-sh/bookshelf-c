import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "../client";
import { books, notes } from "../schema";
import { timestamp } from "../support";
import type { Note } from "../types";

export type NoteInput = {
  bookId: number;
  body: string;
  page: number | null;
};

export async function listNotesForBook(bookId: number): Promise<Note[]> {
  return getDb()
    .select()
    .from(notes)
    .where(eq(notes.bookId, bookId))
    .orderBy(desc(notes.createdAt), desc(notes.id))
    .all();
}

export async function listRecentNotes(
  limit = 10,
): Promise<(Note & { bookTitle: string; bookSlug: string })[]> {
  const rows = getDb()
    .select({ note: notes, title: books.title, slug: books.slug })
    .from(notes)
    .innerJoin(books, eq(notes.bookId, books.id))
    .orderBy(desc(notes.createdAt), desc(notes.id))
    .limit(limit)
    .all();

  return rows.map((row) => ({
    ...row.note,
    bookTitle: row.title,
    bookSlug: row.slug,
  }));
}

export async function getNote(id: number): Promise<Note | null> {
  return getDb().select().from(notes).where(eq(notes.id, id)).get() ?? null;
}

export async function createNote(input: NoteInput): Promise<Note> {
  return getDb()
    .insert(notes)
    .values({
      bookId: input.bookId,
      body: input.body,
      page: input.page,
      createdAt: timestamp(),
    })
    .returning()
    .get();
}

export async function updateNote(
  id: number,
  body: string,
  page: number | null,
): Promise<Note | null> {
  return (
    getDb().update(notes).set({ body, page }).where(eq(notes.id, id)).returning().get() ??
    null
  );
}

export async function deleteNote(id: number): Promise<void> {
  getDb().delete(notes).where(eq(notes.id, id)).run();
}

export async function countNotes(): Promise<number> {
  const row = getDb()
    .select({ total: sql<number>`count(*)` })
    .from(notes)
    .get();
  return Number(row?.total ?? 0);
}
