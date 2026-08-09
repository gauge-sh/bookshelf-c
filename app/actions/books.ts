"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createBook,
  deleteBook,
  getBookById,
  setBookStatus,
  updateBook,
} from "@/db/queries/books";
import { findOrCreateAuthor } from "@/db/queries/authors";
import { withError } from "./shared";
import { routes } from "@/lib/routes";
import {
  firstError,
  parseOptionalCount,
  parseOptionalText,
  parseRating,
  parseStatus,
  parseText,
} from "@/lib/validation";

function readBookForm(formData: FormData) {
  const title = parseText(formData.get("title"), "Title");
  const authorName = parseText(formData.get("authorName"), "Author");
  const status = parseStatus(formData.get("status"));
  const rating = parseRating(formData.get("rating"));
  const pageCount = parseOptionalCount(formData.get("pageCount"), "Page count");
  const summary = parseOptionalText(formData.get("summary"));

  const error = firstError([title, authorName, status, rating, pageCount, summary]);
  if (error) return { ok: false as const, error };

  if (!title.ok || !authorName.ok || !status.ok || !rating.ok) {
    return { ok: false as const, error: "Invalid form." };
  }
  if (!pageCount.ok || !summary.ok) {
    return { ok: false as const, error: "Invalid form." };
  }

  return {
    ok: true as const,
    fields: {
      title: title.value,
      authorName: authorName.value,
      status: status.value,
      rating: rating.value,
      pageCount: pageCount.value,
      summary: summary.value,
    },
  };
}

export async function addBook(formData: FormData) {
  const parsed = readBookForm(formData);
  if (!parsed.ok) redirect(withError(routes.newBook(), parsed.error));

  const fields = parsed.fields;
  const author = await findOrCreateAuthor(fields.authorName);
  const book = await createBook({
    title: fields.title,
    authorId: author.id,
    status: fields.status,
    rating: fields.rating,
    pageCount: fields.pageCount,
    summary: fields.summary,
  });

  revalidatePath(routes.books());
  revalidatePath(routes.authors());
  redirect(routes.book(book.slug));
}

export async function editBook(formData: FormData) {
  const id = Number(formData.get("id"));
  const existing = await getBookById(id);
  if (!existing) redirect(routes.books());

  const parsed = readBookForm(formData);
  if (!parsed.ok) redirect(withError(routes.editBook(existing.slug), parsed.error));

  const fields = parsed.fields;
  const author = await findOrCreateAuthor(fields.authorName);
  const updated = await updateBook(id, {
    title: fields.title,
    authorId: author.id,
    status: fields.status,
    rating: fields.rating,
    pageCount: fields.pageCount,
    summary: fields.summary,
  });

  if (!updated) redirect(routes.books());

  revalidatePath(routes.books());
  revalidatePath(routes.book(updated.slug));
  redirect(routes.book(updated.slug));
}

export async function changeStatus(formData: FormData) {
  const id = Number(formData.get("id"));
  const status = parseStatus(formData.get("status"));
  if (!Number.isInteger(id) || !status.ok) return;

  const updated = await setBookStatus(id, status.value);
  if (!updated) return;

  revalidatePath(routes.books());
  revalidatePath(routes.book(updated.slug));
  revalidatePath(routes.stats());
}

export async function removeBook(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await deleteBook(id);

  revalidatePath(routes.books());
  revalidatePath(routes.authors());
  redirect(routes.books());
}
