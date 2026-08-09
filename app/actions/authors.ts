"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthor, getAuthorById, updateAuthor } from "@/db/queries/authors";
import { withError } from "./shared";
import { routes } from "@/lib/routes";
import {
  firstError,
  parseOptionalText,
  parseText,
  parseYear,
} from "@/lib/validation";

function readAuthorForm(formData: FormData) {
  const authorName = parseText(formData.get("authorName"), "Name");
  const bio = parseOptionalText(formData.get("bio"));
  const country = parseOptionalText(formData.get("country"), { max: 80 });
  const bornIn = parseYear(formData.get("bornIn"));

  const error = firstError([authorName, bio, country, bornIn]);
  if (error) return { ok: false as const, error };
  if (!authorName.ok || !bio.ok || !country.ok || !bornIn.ok) {
    return { ok: false as const, error: "Invalid form." };
  }

  return {
    ok: true as const,
    fields: {
      name: authorName.value,
      bio: bio.value,
      country: country.value,
      bornIn: bornIn.value,
    },
  };
}

export async function addAuthor(formData: FormData) {
  const parsed = readAuthorForm(formData);
  if (!parsed.ok) redirect(withError(routes.newAuthor(), parsed.error));

  const author = await createAuthor(parsed.fields);

  revalidatePath(routes.authors());
  redirect(routes.author(author.slug));
}

export async function editAuthor(formData: FormData) {
  const id = Number(formData.get("id"));
  const existing = await getAuthorById(id);
  if (!existing) redirect(routes.authors());

  const parsed = readAuthorForm(formData);
  if (!parsed.ok) redirect(withError(routes.author(existing.slug), parsed.error));

  const updated = await updateAuthor(id, parsed.fields);
  if (!updated) redirect(routes.authors());

  revalidatePath(routes.authors());
  revalidatePath(routes.author(updated.slug));
  redirect(routes.author(updated.slug));
}
