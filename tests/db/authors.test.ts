import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import {
  authorCount,
  createAuthor,
  deleteAuthor,
  findOrCreateAuthor,
  getAuthorById,
  getAuthorBySlug,
  listAuthorOptions,
  listAuthors,
  updateAuthor,
} from "@/db/queries/authors";
import { listBooks } from "@/db/queries/books";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("listAuthors", () => {
  it("counts the books each author has", async () => {
    const authors = await listAuthors();
    const leGuin = authors.find((author) => author.name === "Ursula K. Le Guin");

    expect(leGuin?.bookCount).toBe(2);
    expect(leGuin?.finishedCount).toBe(1);
  });

  it("averages only the rated books", async () => {
    const authors = await listAuthors();
    const leGuin = authors.find((author) => author.name === "Ursula K. Le Guin");
    expect(leGuin?.averageRating).toBe(5);
  });

  it("keeps an author with no books at zero rather than dropping them", async () => {
    await createAuthor({ name: "Unread Writer", bio: null, country: null, bornIn: null });

    const authors = await listAuthors();
    const unread = authors.find((author) => author.name === "Unread Writer");

    expect(unread?.bookCount).toBe(0);
    expect(unread?.averageRating).toBeNull();
  });

  it("sorts by name", async () => {
    const names = (await listAuthors()).map((author) => author.name);
    expect(names).toEqual([...names].sort());
  });
});

describe("createAuthor", () => {
  it("slugs the name", async () => {
    const author = await createAuthor({
      name: "Italo Calvino",
      bio: null,
      country: "Italy",
      bornIn: 1923,
    });

    expect(author.slug).toBe("italo-calvino");
    expect(await getAuthorBySlug("italo-calvino")).not.toBeNull();
  });

  it("does not collide two authors with the same name", async () => {
    const second = await createAuthor({
      name: "Susanna Clarke",
      bio: null,
      country: null,
      bornIn: null,
    });

    expect(second.slug).toBe("susanna-clarke-2");
  });
});

describe("findOrCreateAuthor", () => {
  it("reuses an author with the same name", async () => {
    const before = await authorCount();
    const author = await findOrCreateAuthor("Ursula K. Le Guin");

    expect(author.id).toBe(library.authorId);
    expect(await authorCount()).toBe(before);
  });

  it("matches on the slug, so punctuation and case do not matter", async () => {
    const author = await findOrCreateAuthor("ursula k le guin");
    expect(author.id).toBe(library.authorId);
  });

  it("creates one when the name is new", async () => {
    const before = await authorCount();
    await findOrCreateAuthor("Annie Dillard");
    expect(await authorCount()).toBe(before + 1);
  });
});

describe("updateAuthor", () => {
  it("re-slugs on a rename", async () => {
    const updated = await updateAuthor(library.otherAuthorId, {
      name: "Susanna M. Clarke",
      bio: null,
      country: "United Kingdom",
      bornIn: 1959,
    });

    expect(updated?.slug).toBe("susanna-m-clarke");
  });

  it("keeps the slug when the name is unchanged", async () => {
    const updated = await updateAuthor(library.otherAuthorId, {
      name: "Susanna Clarke",
      bio: "Two novels.",
      country: null,
      bornIn: null,
    });

    expect(updated?.slug).toBe("susanna-clarke");
    expect(updated?.bio).toBe("Two novels.");
  });

  it("is null for an author who is not there", async () => {
    expect(
      await updateAuthor(9999, { name: "Ghost", bio: null, country: null, bornIn: null }),
    ).toBeNull();
  });
});

describe("deleteAuthor", () => {
  it("takes that author's books with them", async () => {
    await deleteAuthor(library.authorId);

    expect(await getAuthorById(library.authorId)).toBeNull();
    expect(await listBooks()).toHaveLength(1);
  });
});

describe("listAuthorOptions", () => {
  it("returns just what a picker needs, in name order", async () => {
    const options = await listAuthorOptions();
    expect(options[0]).toEqual({
      id: library.otherAuthorId,
      name: "Susanna Clarke",
    });
  });
});
