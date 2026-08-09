import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { BookList } from "@/components/BookList";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { SubmitButton } from "@/components/SubmitButton";
import { removeTag } from "@/app/actions/tags";
import { getTagBySlug, listBooksWithTag } from "@/db/queries/tags";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export default async function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) notFound();

  const books = await listBooksWithTag(tag.id);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <BackLink href={routes.tags()} label="All tags" />

      <div className="mt-6">
        <PageHeader
          title={tag.name}
          description={pluralize(books.length, "book")}
          action={
            <Link href={routes.books(`?tag=${tag.slug}`)} className="underline">
              Filter the book list
            </Link>
          }
        />
      </div>

      <BookList books={books} empty="Nothing carries this tag." />

      <Section title="Remove">
        <form action={removeTag}>
          <input type="hidden" name="id" value={tag.id} />
          <SubmitButton label="Delete this tag" variant="quiet" />
        </form>
      </Section>
    </main>
  );
}
