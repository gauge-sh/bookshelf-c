import Link from "next/link";
import { connection } from "next/server";
import { AuthorList } from "@/components/AuthorList";
import { PageHeader } from "@/components/PageHeader";
import { listAuthors } from "@/db/queries/authors";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export default async function AuthorsPage() {
  await connection();

  const authors = await listAuthors();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Authors"
        description={pluralize(authors.length, "author")}
        action={
          <Link href={routes.newAuthor()} className="underline">
            Add an author
          </Link>
        }
      />
      <AuthorList authors={authors} />
    </main>
  );
}
