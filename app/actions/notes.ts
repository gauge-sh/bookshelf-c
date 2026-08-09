"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createNote, deleteNote, getNote } from "@/db/queries/notes";
import { getBookById } from "@/db/queries/books";
import { withError } from "./shared";
import { routes } from "@/lib/routes";
import { firstError, parseId, parseOptionalCount, parseText } from "@/lib/validation";

export async function addNote(formData: FormData) {
  const bookId = parseId(formData.get("bookId"), "Book");
  const body = parseText(formData.get("body"), "Note", { max: 2000 });
  const page = parseOptionalCount(formData.get("page"), "Page");

  if (!bookId.ok) return;

  const book = await getBookById(bookId.value);
  if (!book) return;

  const error = firstError([body, page]);
  if (error) redirect(withError(routes.book(book.slug), error));
  if (!body.ok || !page.ok) return;

  await createNote({ bookId: book.id, body: body.value, page: page.value });

  revalidatePath(routes.book(book.slug));
}

export async function removeNote(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const note = await getNote(id);
  if (!note) return;

  const book = await getBookById(note.bookId);
  await deleteNote(id);

  if (book) revalidatePath(routes.book(book.slug));
}
