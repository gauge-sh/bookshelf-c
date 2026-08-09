import Link from "next/link";
import type { BookSummary } from "@/db";
import { Card } from "./Card";
import { RatingStars } from "./RatingStars";
import { StatusBadge } from "./StatusBadge";
import { truncate } from "@/lib/format";
import { routes } from "@/lib/routes";

export function BookCard({ book }: { book: BookSummary }) {
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-2">
        <Link href={routes.book(book.slug)} className="font-medium hover:underline">
          {book.title}
        </Link>
        <StatusBadge status={book.status} />
      </div>
      <p className="mt-1 text-sm text-gray-500">{book.authorName}</p>
      {book.summary ? (
        <p className="mt-2 text-sm text-gray-600">{truncate(book.summary, 110)}</p>
      ) : null}
      <div className="mt-2">
        <RatingStars rating={book.rating} />
      </div>
    </Card>
  );
}
