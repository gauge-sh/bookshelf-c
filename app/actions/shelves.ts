"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getBookById } from "@/db/queries/books";
import {
  addBookToShelf,
  createShelf,
  deleteShelf,
  getShelfBySlug,
  removeBookFromShelf,
} from "@/db/queries/shelves";
import { withError } from "./shared";
import { routes } from "@/lib/routes";
import { firstError, parseId, parseOptionalText, parseText } from "@/lib/validation";

export async function addShelf(formData: FormData) {
  const shelfName = parseText(formData.get("shelfName"), "Shelf name", { max: 80 });
  const description = parseOptionalText(formData.get("description"), { max: 300 });

  const error = firstError([shelfName, description]);
  if (error) redirect(withError(routes.newShelf(), error));
  if (!shelfName.ok || !description.ok) return;

  const shelf = await createShelf({
    name: shelfName.value,
    description: description.value,
  });

  revalidatePath(routes.shelves());
  redirect(routes.shelf(shelf.slug));
}

export async function removeShelf(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await deleteShelf(id);

  revalidatePath(routes.shelves());
  redirect(routes.shelves());
}

export async function shelveBook(formData: FormData) {
  const bookId = parseId(formData.get("bookId"), "Book");
  const shelfId = parseId(formData.get("shelfId"), "Shelf");
  if (!bookId.ok || !shelfId.ok) return;

  const book = await getBookById(bookId.value);
  if (!book) return;

  await addBookToShelf(bookId.value, shelfId.value);

  revalidatePath(routes.book(book.slug));
  revalidatePath(routes.shelves());
}

export async function unshelveBook(formData: FormData) {
  const bookId = parseId(formData.get("bookId"), "Book");
  const shelfId = parseId(formData.get("shelfId"), "Shelf");
  if (!bookId.ok || !shelfId.ok) return;

  const book = await getBookById(bookId.value);
  await removeBookFromShelf(bookId.value, shelfId.value);

  if (book) revalidatePath(routes.book(book.slug));
  revalidatePath(routes.shelves());

  const slug = String(formData.get("shelfSlug") ?? "");
  if (slug) {
    const shelf = await getShelfBySlug(slug);
    if (shelf) revalidatePath(routes.shelf(shelf.slug));
  }
}
