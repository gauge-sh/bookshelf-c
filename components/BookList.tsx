import type { BookSummary } from "@/db";
import { BookRow } from "./BookRow";
import { EmptyState } from "./EmptyState";

export function BookList({
  books,
  empty = "No books here yet.",
}: {
  books: BookSummary[];
  empty?: string;
}) {
  if (books.length === 0) return <EmptyState message={empty} />;

  return (
    <ul className="divide-y divide-gray-200">
      {books.map((book) => (
        <BookRow key={book.id} book={book} />
      ))}
    </ul>
  );
}
