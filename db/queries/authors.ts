import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "../client";
import { authors, books } from "../schema";
import type { Author, AuthorSummary } from "../types";
import { slugify, uniqueSlug } from "@/lib/slug";

export type AuthorInput = {
  name: string;
  bio: string | null;
  country: string | null;
  bornIn: number | null;
};

function summarySelect() {
  return {
    id: authors.id,
    name: authors.name,
    slug: authors.slug,
    bio: authors.bio,
    country: authors.country,
    bornIn: authors.bornIn,
    bookCount: sql<number>`count(${books.id})`,
    finishedCount: sql<number>`sum(case when ${books.status} = 'finished' then 1 else 0 end)`,
    averageRating: sql<number | null>`avg(${books.rating})`,
  };
}

export async function listAuthors(): Promise<AuthorSummary[]> {
  const rows = getDb()
    .select(summarySelect())
    .from(authors)
    .leftJoin(books, eq(books.authorId, authors.id))
    .groupBy(authors.id)
    .orderBy(asc(authors.name))
    .all();

  return rows.map((row) => ({
    ...row,
    bookCount: Number(row.bookCount ?? 0),
    finishedCount: Number(row.finishedCount ?? 0),
    averageRating: row.averageRating === null ? null : Number(row.averageRating),
  }));
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  return getDb().select().from(authors).where(eq(authors.slug, slug)).get() ?? null;
}

export async function getAuthorById(id: number): Promise<Author | null> {
  return getDb().select().from(authors).where(eq(authors.id, id)).get() ?? null;
}

export async function listAuthorOptions(): Promise<
  { id: number; name: string }[]
> {
  return getDb()
    .select({ id: authors.id, name: authors.name })
    .from(authors)
    .orderBy(asc(authors.name))
    .all();
}

async function slugForName(name: string, exceptId?: number) {
  const taken = getDb()
    .select({ id: authors.id, slug: authors.slug })
    .from(authors)
    .all()
    .filter((row) => row.id !== exceptId)
    .map((row) => row.slug);

  return uniqueSlug(slugify(name), taken);
}

export async function createAuthor(input: AuthorInput): Promise<Author> {
  return getDb()
    .insert(authors)
    .values({
      name: input.name,
      slug: await slugForName(input.name),
      bio: input.bio,
      country: input.country,
      bornIn: input.bornIn,
    })
    .returning()
    .get();
}

export async function updateAuthor(
  id: number,
  input: AuthorInput,
): Promise<Author | null> {
  const db = getDb();
  const existing = db.select().from(authors).where(eq(authors.id, id)).get();
  if (!existing) return null;

  const slug =
    existing.name === input.name ? existing.slug : await slugForName(input.name, id);

  return (
    db
      .update(authors)
      .set({
        name: input.name,
        slug,
        bio: input.bio,
        country: input.country,
        bornIn: input.bornIn,
      })
      .where(eq(authors.id, id))
      .returning()
      .get() ?? null
  );
}

export async function deleteAuthor(id: number): Promise<void> {
  getDb().delete(authors).where(eq(authors.id, id)).run();
}

/**
 * Authors are typed as free text on the book form, so the same name should not
 * create a second row. Falls back to creating one when the name is new.
 */
export async function findOrCreateAuthor(name: string): Promise<Author> {
  const db = getDb();
  const slug = slugify(name);
  const existing = db.select().from(authors).where(eq(authors.slug, slug)).get();
  if (existing) return existing;

  return createAuthor({ name, bio: null, country: null, bornIn: null });
}

/** Used by the seed script so reruns do not stack duplicate rows. */
export async function authorCount(): Promise<number> {
  const row = getDb()
    .select({ total: sql<number>`count(*)` })
    .from(authors)
    .get();
  return Number(row?.total ?? 0);
}
