import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { deleteBook, listBooks } from "@/db/queries/books";
import {
  createTag,
  deleteTag,
  findOrCreateTag,
  getTagBySlug,
  listBooksWithTag,
  listTags,
  listTagsWithout,
  tagBook,
  untagBook,
} from "@/db/queries/tags";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("createTag", () => {
  it("slugs the name and keeps the colour", async () => {
    const tag = await createTag("magical realism", "violet");

    expect(tag.slug).toBe("magical-realism");
    expect(tag.color).toBe("violet");
  });
});

describe("findOrCreateTag", () => {
  it("reuses a tag whatever the casing", async () => {
    const tag = await findOrCreateTag("Science Fiction");
    expect(tag.id).toBe(library.tagId);
    expect(await listTags()).toHaveLength(1);
  });

  it("creates one when it is new", async () => {
    await findOrCreateTag("essays", "amber");
    expect(await listTags()).toHaveLength(2);
  });

  it("defaults the colour", async () => {
    const tag = await findOrCreateTag("essays");
    expect(tag.color).toBe("slate");
  });
});

describe("listTags", () => {
  it("counts the books carrying each tag", async () => {
    const tags = await listTags();
    expect(tags[0].bookCount).toBe(2);
  });

  it("keeps a tag with no books", async () => {
    await createTag("unused", "slate");

    const tags = await listTags();
    expect(tags.find((tag) => tag.name === "unused")?.bookCount).toBe(0);
  });
});

describe("tagging", () => {
  it("adds and removes a tag from a book", async () => {
    const tag = await createTag("quiet", "emerald");

    await tagBook(library.bookId, tag.id);
    expect(await listBooksWithTag(tag.id)).toHaveLength(1);

    await untagBook(library.bookId, tag.id);
    expect(await listBooksWithTag(tag.id)).toHaveLength(0);
  });

  it("does not double-apply a tag", async () => {
    await tagBook(library.bookId, library.tagId);
    expect(await listBooksWithTag(library.tagId)).toHaveLength(2);
  });

  it("lists books alphabetically with their authors", async () => {
    const books = await listBooksWithTag(library.tagId);
    expect(books.map((book) => book.title)).toEqual([
      "The Dispossessed",
      "The Left Hand of Darkness",
    ]);
    expect(books[0].authorName).toBe("Ursula K. Le Guin");
  });
});

describe("listTagsWithout", () => {
  it("offers only tags the book does not carry", async () => {
    const other = await createTag("essays", "amber");

    const options = await listTagsWithout(library.bookId);
    expect(options.map((tag) => tag.id)).toEqual([other.id]);
  });
});

describe("deleteTag", () => {
  it("leaves the books alone", async () => {
    await deleteTag(library.tagId);

    expect(await getTagBySlug("science-fiction")).toBeNull();
    expect(await listBooks()).toHaveLength(3);
  });

  it("drops the link when a tagged book is deleted", async () => {
    await deleteBook(library.bookId);
    expect((await listTags())[0].bookCount).toBe(1);
  });
});
