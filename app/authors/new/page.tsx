import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { SubmitButton } from "@/components/SubmitButton";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { addAuthor } from "@/app/actions/authors";
import { firstParam } from "@/app/actions/shared";
import { routes } from "@/lib/routes";

export default async function NewAuthorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const error = firstParam((await searchParams).error);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <BackLink href={routes.authors()} label="All authors" />

      <div className="mt-6">
        <Notice message={error} />
      </div>

      <PageHeader
        title="Add an author"
        description="Adding a book with a new author name does this for you."
      />

      <form action={addAuthor} className="space-y-4">
        <TextField label="Name" field="authorName" required placeholder="Italo Calvino" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Country" field="country" placeholder="Italy" />
          <TextField label="Born" field="bornIn" type="number" placeholder="1923" />
        </div>
        <TextAreaField label="Note" field="bio" placeholder="Why you keep coming back." />
        <SubmitButton label="Save" />
      </form>
    </main>
  );
}
