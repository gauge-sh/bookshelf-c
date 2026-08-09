"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getBookById } from "@/db/queries/books";
import { deleteTag, findOrCreateTag, tagBook, untagBook } from "@/db/queries/tags";
import { withError } from "./shared";
import { routes } from "@/lib/routes";
import { isTagColor } from "@/lib/colors";
import { parseId, parseText } from "@/lib/validation";

export async function addTagToBook(formData: FormData) {
  const bookId = parseId(formData.get("bookId"), "Book");
  const tagName = parseText(formData.get("tagName"), "Tag", { max: 40 });
  if (!bookId.ok) return;

  const book = await getBookById(bookId.value);
  if (!book) return;

  if (!tagName.ok) redirect(withError(routes.book(book.slug), tagName.error));

  const colorInput = String(formData.get("color") ?? "");
  const color = isTagColor(colorInput) ? colorInput : "slate";

  const tag = await findOrCreateTag(tagName.value, color);
  await tagBook(book.id, tag.id);

  revalidatePath(routes.book(book.slug));
  revalidatePath(routes.tags());
}

export async function removeTagFromBook(formData: FormData) {
  const bookId = parseId(formData.get("bookId"), "Book");
  const tagId = parseId(formData.get("tagId"), "Tag");
  if (!bookId.ok || !tagId.ok) return;

  const book = await getBookById(bookId.value);
  await untagBook(bookId.value, tagId.value);

  if (book) revalidatePath(routes.book(book.slug));
  revalidatePath(routes.tags());
}

export async function removeTag(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await deleteTag(id);

  revalidatePath(routes.tags());
  redirect(routes.tags());
}
