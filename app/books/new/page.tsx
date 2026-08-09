import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { SelectField } from "@/components/SelectField";
import { SubmitButton } from "@/components/SubmitButton";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { addBook } from "@/app/actions/books";
import { firstParam } from "@/app/actions/shared";
import { listAuthorOptions } from "@/db/queries/authors";
import { routes } from "@/lib/routes";
import { STATUSES, statusLabel } from "@/lib/status";

export default async function NewBookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const error = firstParam((await searchParams).error);
  const authors = await listAuthorOptions();

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <BackLink href={routes.books()} label="All books" />

      <div className="mt-6">
        <Notice message={error} />
      </div>

      <PageHeader title="Add a book" description="Only the title and author matter." />

      <form action={addBook} className="space-y-4">
        <TextField label="Title" field="title" required placeholder="Piranesi" />
        <TextField
          label="Author"
          field="authorName"
          required
          placeholder="Susanna Clarke"
          hint={
            authors.length > 0
              ? `Existing: ${authors
                  .slice(0, 4)
                  .map((author) => author.name)
                  .join(", ")}${authors.length > 4 ? "…" : ""}`
              : undefined
          }
        />
        <SelectField
          label="Status"
          field="status"
          defaultValue="want-to-read"
          options={STATUSES.map((status) => ({
            value: status,
            label: statusLabel(status),
          }))}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Pages" field="pageCount" type="number" min={0} />
          <TextField
            label="Rating"
            field="rating"
            type="number"
            min={0}
            max={5}
            hint="Leave blank until you have finished."
          />
        </div>
        <TextAreaField
          label="Summary"
          field="summary"
          placeholder="A line to remind you why it is here."
        />
        <SubmitButton label="Save" />
      </form>
    </main>
  );
}
