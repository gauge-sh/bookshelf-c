import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { SelectField } from "@/components/SelectField";
import { SubmitButton } from "@/components/SubmitButton";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { editBook } from "@/app/actions/books";
import { firstParam } from "@/app/actions/shared";
import { getBookBySlug } from "@/db/queries/books";
import { routes } from "@/lib/routes";
import { STATUSES, statusLabel } from "@/lib/status";

export default async function EditBookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) notFound();

  const error = firstParam((await searchParams).error);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <BackLink href={routes.book(book.slug)} label="Back to the book" />

      <div className="mt-6">
        <Notice message={error} />
      </div>

      <PageHeader title="Edit book" description={book.title} />

      <form action={editBook} className="space-y-4">
        <input type="hidden" name="id" value={book.id} />
        <TextField label="Title" field="title" required defaultValue={book.title} />
        <TextField
          label="Author"
          field="authorName"
          required
          defaultValue={book.authorName}
          hint="Renaming here moves the book to that author."
        />
        <SelectField
          label="Status"
          field="status"
          defaultValue={book.status}
          options={STATUSES.map((status) => ({
            value: status,
            label: statusLabel(status),
          }))}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Pages"
            field="pageCount"
            type="number"
            min={0}
            defaultValue={book.pageCount}
          />
          <TextField
            label="Rating"
            field="rating"
            type="number"
            min={0}
            max={5}
            defaultValue={book.rating}
          />
        </div>
        <TextAreaField label="Summary" field="summary" defaultValue={book.summary} />
        <SubmitButton label="Save changes" />
      </form>
    </main>
  );
}
