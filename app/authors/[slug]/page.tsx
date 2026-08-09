import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { BookList } from "@/components/BookList";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { StatGrid } from "@/components/StatGrid";
import { StatTile } from "@/components/StatTile";
import { SubmitButton } from "@/components/SubmitButton";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { editAuthor } from "@/app/actions/authors";
import { firstParam } from "@/app/actions/shared";
import { getAuthorBySlug } from "@/db/queries/authors";
import { listBooks } from "@/db/queries/books";
import { averageRating } from "@/lib/rating";
import { routes } from "@/lib/routes";

export default async function AuthorPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

  const error = firstParam((await searchParams).error);
  const books = await listBooks({ authorId: author.id, sort: "title" });
  const finished = books.filter((book) => book.status === "finished");
  const average = averageRating(books.map((book) => book.rating));

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <BackLink href={routes.authors()} label="All authors" />

      <div className="mt-6">
        <Notice message={error} />
      </div>

      <PageHeader
        title={author.name}
        description={[author.country, author.bornIn].filter(Boolean).join(" · ")}
      />

      {author.bio ? <p className="mb-8 text-sm text-gray-600">{author.bio}</p> : null}

      <StatGrid>
        <StatTile label="Books" value={books.length} />
        <StatTile label="Finished" value={finished.length} />
        <StatTile label="Average rating" value={average ?? "—"} />
        <StatTile
          label="Unread"
          value={books.filter((book) => book.status === "want-to-read").length}
        />
      </StatGrid>

      <Section title="On the shelf">
        <BookList books={books} empty="No books by this author yet." />
      </Section>

      <Section title="Details">
        <form action={editAuthor} className="space-y-4">
          <input type="hidden" name="id" value={author.id} />
          <TextField label="Name" field="authorName" required defaultValue={author.name} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Country" field="country" defaultValue={author.country} />
            <TextField
              label="Born"
              field="bornIn"
              type="number"
              defaultValue={author.bornIn}
            />
          </div>
          <TextAreaField label="Note" field="bio" defaultValue={author.bio} />
          <SubmitButton label="Save" />
        </form>
      </Section>
    </main>
  );
}
