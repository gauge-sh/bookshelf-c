import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { seedTestLibrary, startTestDatabase, stopTestDatabase } from "@/db/testing";
import { deleteBook } from "@/db/queries/books";
import {
  countNotes,
  createNote,
  deleteNote,
  getNote,
  listNotesForBook,
  listRecentNotes,
  updateNote,
} from "@/db/queries/notes";

let library: Awaited<ReturnType<typeof seedTestLibrary>>;

beforeEach(async () => {
  startTestDatabase();
  library = await seedTestLibrary();
});

afterEach(() => {
  stopTestDatabase();
});

describe("createNote", () => {
  it("stores the page when there is one", async () => {
    const note = await createNote({
      bookId: library.bookId,
      body: "A second thought.",
      page: 120,
    });

    expect(note.page).toBe(120);
    expect(note.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("allows a note without a page", async () => {
    const note = await createNote({
      bookId: library.bookId,
      body: "No page for this one.",
      page: null,
    });

    expect(note.page).toBeNull();
  });
});

describe("listNotesForBook", () => {
  it("returns newest first", async () => {
    await createNote({ bookId: library.bookId, body: "Later thought.", page: null });

    const notes = await listNotesForBook(library.bookId);
    expect(notes[0].body).toBe("Later thought.");
    expect(notes).toHaveLength(2);
  });

  it("is empty for a book with no notes", async () => {
    expect(await listNotesForBook(library.secondBookId)).toEqual([]);
  });
});

describe("listRecentNotes", () => {
  it("carries the book title along", async () => {
    const notes = await listRecentNotes(5);
    expect(notes[0].bookTitle).toBe("The Left Hand of Darkness");
    expect(notes[0].bookSlug).toBe(library.bookSlug);
  });

  it("honours the limit", async () => {
    await createNote({ bookId: library.secondBookId, body: "One", page: null });
    await createNote({ bookId: library.secondBookId, body: "Two", page: null });

    expect(await listRecentNotes(2)).toHaveLength(2);
  });
});

describe("updateNote and deleteNote", () => {
  it("edits the body and the page together", async () => {
    const notes = await listNotesForBook(library.bookId);
    const updated = await updateNote(notes[0].id, "Rewritten.", 51);

    expect(updated?.body).toBe("Rewritten.");
    expect(updated?.page).toBe(51);
  });

  it("is null when the note is gone", async () => {
    expect(await updateNote(9999, "Nothing", null)).toBeNull();
  });

  it("removes a single note", async () => {
    const notes = await listNotesForBook(library.bookId);
    await deleteNote(notes[0].id);

    expect(await getNote(notes[0].id)).toBeNull();
    expect(await countNotes()).toBe(0);
  });
});

describe("cascade", () => {
  it("deletes the notes when the book goes", async () => {
    await deleteBook(library.bookId);
    expect(await countNotes()).toBe(0);
  });
});
