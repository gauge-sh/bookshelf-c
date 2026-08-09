import Link from "next/link";
import type { BookSummary } from "@/db";
import { BookMeta } from "./BookMeta";
import { ProgressBar } from "./ProgressBar";
import { progressPercent } from "@/lib/progress";
import { routes } from "@/lib/routes";

export function BookRow({ book }: { book: BookSummary }) {
  const progress =
    book.status === "reading"
      ? progressPercent(book.furthestPage, book.pageCount)
      : null;

  return (
    <li className="py-3">
      <Link href={routes.book(book.slug)} className="font-medium hover:underline">
        {book.title}
      </Link>
      <div className="mt-1">
        <BookMeta book={book} />
      </div>
      <ProgressBar value={progress} label={`p.${book.furthestPage}`} />
    </li>
  );
}
