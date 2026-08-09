import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { deleteBook, listBooks } from "@/db/queries/books";
import {
  addBookToShelf,
  createShelf,
  deleteShelf,
  getShelfBySlug,
  listBooksOnShelf,
  listShelves,
  listShelvesWithout,
  removeBookFromShelf,
  updateShelf,
} from "@/db/queries/shelves";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("createShelf", () => {
  it("slugs the name", async () => {
    const shelf = await createShelf({ name: "Desk pile", description: null });
    expect(shelf.slug).toBe("desk-pile");
  });

  it("keeps two shelves with the same name apart", async () => {
    const shelf = await createShelf({ name: "Winter reading", description: null });
    expect(shelf.slug).toBe("winter-reading-2");
  });
});

describe("listShelves", () => {
  it("counts the books on each shelf", async () => {
    const shelves = await listShelves();
    expect(shelves).toHaveLength(1);
    expect(shelves[0].bookCount).toBe(1);
  });

  it("shows an empty shelf as zero", async () => {
    await createShelf({ name: "Someday", description: null });

    const shelves = await listShelves();
    const someday = shelves.find((shelf) => shelf.name === "Someday");
    expect(someday?.bookCount).toBe(0);
  });
});

describe("shelving", () => {
  it("puts a book on a shelf and takes it off again", async () => {
    await addBookToShelf(library.secondBookId, library.shelfId);
    expect(await listBooksOnShelf(library.shelfId)).toHaveLength(2);

    await removeBookFromShelf(library.secondBookId, library.shelfId);
    expect(await listBooksOnShelf(library.shelfId)).toHaveLength(1);
  });

  it("is idempotent — shelving twice does not duplicate", async () => {
    await addBookToShelf(library.bookId, library.shelfId);
    await addBookToShelf(library.bookId, library.shelfId);

    expect(await listBooksOnShelf(library.shelfId)).toHaveLength(1);
  });

  it("carries the author and progress onto the shelf listing", async () => {
    const books = await listBooksOnShelf(library.shelfId);
    expect(books[0].authorName).toBe("Ursula K. Le Guin");
    expect(books[0].furthestPage).toBe(0);
  });
});

describe("listShelvesWithout", () => {
  it("offers only the shelves the book is not on", async () => {
    await createShelf({ name: "Someday", description: null });

    const options = await listShelvesWithout(library.bookId);
    expect(options.map((shelf) => shelf.name)).toEqual(["Someday"]);
  });
});

describe("updateShelf and deleteShelf", () => {
  it("renames without changing the slug", async () => {
    const updated = await updateShelf(library.shelfId, {
      name: "Cold weather reading",
      description: null,
    });

    expect(updated?.name).toBe("Cold weather reading");
    expect(updated?.slug).toBe("winter-reading");
  });

  it("leaves the books behind when the shelf goes", async () => {
    await deleteShelf(library.shelfId);

    expect(await getShelfBySlug("winter-reading")).toBeNull();
    expect(await listBooks()).toHaveLength(3);
  });

  it("unshelves a book that is deleted", async () => {
    await deleteBook(library.bookId);
    expect(await listBooksOnShelf(library.shelfId)).toHaveLength(0);
  });
});
