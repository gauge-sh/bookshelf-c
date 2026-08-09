import Link from "next/link";
import { connection } from "next/server";
import { BookList } from "@/components/BookList";
import { FilterBar } from "@/components/FilterBar";
import { PageHeader } from "@/components/PageHeader";
import { SearchField } from "@/components/SearchField";
import { listBooks } from "@/db/queries/books";
import { describeQuery, isFiltered, parseBookQuery } from "@/lib/filters";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const query = parseBookQuery(await searchParams);
  const books = await listBooks({
    status: query.status ?? undefined,
    shelfSlug: query.shelf ?? undefined,
    tagSlug: query.tag ?? undefined,
    query: query.q ?? undefined,
    sort: query.sort,
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Books"
        description={
          isFiltered(query) ? describeQuery(query) : "Everything on the shelf."
        }
        action={
          <Link href={routes.newBook()} className="underline">
            Add a book
          </Link>
        }
      />

      <div className="mb-6">
        <SearchField action={routes.books()} placeholder="Filter by title or author" />
      </div>

      <FilterBar query={query} />

      <p className="mb-3 text-xs text-gray-400">{pluralize(books.length, "book")}</p>

      <BookList
        books={books}
        empty={
          isFiltered(query)
            ? "Nothing matches those filters."
            : "The shelf is empty — add the first book."
        }
      />

      {isFiltered(query) ? (
        <p className="mt-6 text-sm">
          <Link href={routes.books()} className="underline">
            Clear filters
          </Link>
        </p>
      ) : null}
    </main>
  );
}
