import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { BookList } from "@/components/BookList";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { SubmitButton } from "@/components/SubmitButton";
import { removeShelf } from "@/app/actions/shelves";
import { getShelfBySlug, listBooksOnShelf } from "@/db/queries/shelves";
import { formatDate } from "@/lib/dates";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export default async function ShelfPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const shelf = await getShelfBySlug(slug);
  if (!shelf) notFound();

  const books = await listBooksOnShelf(shelf.id);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <BackLink href={routes.shelves()} label="All shelves" />

      <div className="mt-6">
        <PageHeader
          title={shelf.name}
          description={shelf.description ?? undefined}
          action={
            <Link
              href={routes.books(`?shelf=${shelf.slug}`)}
              className="underline"
            >
              Filter the book list
            </Link>
          }
        />
      </div>

      <p className="mb-4 text-xs text-gray-400">
        {pluralize(books.length, "book")} · made {formatDate(shelf.createdAt)}
      </p>

      <BookList books={books} empty="Nothing on this shelf yet." />

      <Section title="Remove">
        <form action={removeShelf}>
          <input type="hidden" name="id" value={shelf.id} />
          <SubmitButton
            label="Delete this shelf (the books stay)"
            variant="quiet"
          />
        </form>
      </Section>
    </main>
  );
}
