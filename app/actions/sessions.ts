"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getBookById } from "@/db/queries/books";
import { createSession, deleteSession } from "@/db/queries/sessions";
import { withError } from "./shared";
import { routes } from "@/lib/routes";
import { sessionFits } from "@/lib/progress";
import {
  firstError,
  parseDay,
  parseId,
  parseOptionalCount,
  parseOptionalText,
} from "@/lib/validation";

export async function logSession(formData: FormData) {
  const bookId = parseId(formData.get("bookId"), "Book");
  const readOn = parseDay(formData.get("readOn"));
  const startPage = parseOptionalCount(formData.get("startPage"), "Start page");
  const endPage = parseOptionalCount(formData.get("endPage"), "End page");
  const minutes = parseOptionalCount(formData.get("minutes"), "Minutes", {
    max: 1440,
  });

  const returnTo = parseOptionalText(formData.get("returnTo"), { max: 200 });
  const target = returnTo.ok && returnTo.value ? returnTo.value : routes.sessions();

  const error = firstError([bookId, readOn, startPage, endPage, minutes]);
  if (error) redirect(withError(target, error));
  if (!bookId.ok || !readOn.ok || !startPage.ok || !endPage.ok || !minutes.ok) return;

  if (startPage.value === null || endPage.value === null) {
    redirect(withError(target, "A session needs a start and an end page."));
  }

  const book = await getBookById(bookId.value);
  if (!book) redirect(withError(target, "That book is not in the library."));

  const session = {
    startPage: startPage.value,
    endPage: endPage.value,
    minutes: minutes.value,
  };

  if (!sessionFits(session, book.pageCount)) {
    redirect(
      withError(target, "Those pages do not fit the book — check the numbers."),
    );
  }

  const created = await createSession({
    bookId: book.id,
    readOn: readOn.value,
    startPage: session.startPage,
    endPage: session.endPage,
    minutes: session.minutes,
  });

  if (!created) {
    redirect(withError(target, "That session is already logged."));
  }

  revalidatePath(routes.sessions());
  revalidatePath(routes.stats());
  revalidatePath(routes.book(book.slug));
}

export async function removeSession(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  await deleteSession(id);

  revalidatePath(routes.sessions());
  revalidatePath(routes.stats());
}
