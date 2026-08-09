import { and, asc, eq, sql } from "drizzle-orm";
import { getDb } from "../client";
import { books, booksToTags, tags } from "../schema";
import { selectBooksWithAuthor, toSummaries } from "../support";
import type { BookSummary, Tag, TagSummary } from "../types";
import { slugify, uniqueSlug } from "@/lib/slug";

export async function listTags(): Promise<TagSummary[]> {
  const rows = getDb()
    .select({
      id: tags.id,
      name: tags.name,
      slug: tags.slug,
      color: tags.color,
      bookCount: sql<number>`count(${booksToTags.bookId})`,
    })
    .from(tags)
    .leftJoin(booksToTags, eq(booksToTags.tagId, tags.id))
    .groupBy(tags.id)
    .orderBy(asc(tags.name))
    .all();

  return rows.map((row) => ({ ...row, bookCount: Number(row.bookCount ?? 0) }));
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  return getDb().select().from(tags).where(eq(tags.slug, slug)).get() ?? null;
}

export async function listBooksWithTag(tagId: number): Promise<BookSummary[]> {
  const db = getDb();
  const rows = selectBooksWithAuthor(db)
    .innerJoin(booksToTags, eq(booksToTags.bookId, books.id))
    .where(eq(booksToTags.tagId, tagId))
    .orderBy(asc(books.title))
    .all()
    .map((row) => ({ book: row.book, author: row.author }));

  return toSummaries(db, rows);
}

export async function createTag(name: string, color: string): Promise<Tag> {
  const db = getDb();
  const taken = db
    .select({ slug: tags.slug })
    .from(tags)
    .all()
    .map((row) => row.slug);

  return db
    .insert(tags)
    .values({ name, slug: uniqueSlug(slugify(name), taken), color })
    .returning()
    .get();
}

export async function findOrCreateTag(name: string, color = "slate"): Promise<Tag> {
  const db = getDb();
  const existing = db.select().from(tags).where(eq(tags.slug, slugify(name))).get();
  return existing ?? createTag(name, color);
}

export async function deleteTag(id: number): Promise<void> {
  getDb().delete(tags).where(eq(tags.id, id)).run();
}

export async function tagBook(bookId: number, tagId: number): Promise<void> {
  getDb().insert(booksToTags).values({ bookId, tagId }).onConflictDoNothing().run();
}

export async function untagBook(bookId: number, tagId: number): Promise<void> {
  getDb()
    .delete(booksToTags)
    .where(and(eq(booksToTags.bookId, bookId), eq(booksToTags.tagId, tagId)))
    .run();
}

export async function listTagsWithout(bookId: number): Promise<Tag[]> {
  const db = getDb();
  const applied = db
    .select({ tagId: booksToTags.tagId })
    .from(booksToTags)
    .where(eq(booksToTags.bookId, bookId))
    .all()
    .map((row) => row.tagId);

  return db
    .select()
    .from(tags)
    .orderBy(asc(tags.name))
    .all()
    .filter((tag) => !applied.includes(tag.id));
}
