import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { SubmitButton } from "@/components/SubmitButton";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { addShelf } from "@/app/actions/shelves";
import { firstParam } from "@/app/actions/shared";
import { routes } from "@/lib/routes";

export default async function NewShelfPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const error = firstParam((await searchParams).error);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <BackLink href={routes.shelves()} label="All shelves" />

      <div className="mt-6">
        <Notice message={error} />
      </div>

      <PageHeader title="New shelf" description="A name is enough." />

      <form action={addShelf} className="space-y-4">
        <TextField
          label="Name"
          field="shelfName"
          required
          placeholder="Winter reading"
        />
        <TextAreaField
          label="Description"
          field="description"
          placeholder="What belongs here."
        />
        <SubmitButton label="Save" />
      </form>
    </main>
  );
}
