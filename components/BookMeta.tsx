import Link from "next/link";
import type { BookSummary } from "@/db";
import { RatingStars } from "./RatingStars";
import { StatusBadge } from "./StatusBadge";
import { formatCount } from "@/lib/format";
import { routes } from "@/lib/routes";

export function BookMeta({ book }: { book: BookSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
      <StatusBadge status={book.status} />
      <Link href={routes.author(book.authorSlug)} className="hover:underline">
        {book.authorName}
      </Link>
      {book.pageCount ? <span>{formatCount(book.pageCount)} pages</span> : null}
      <RatingStars rating={book.rating} />
    </div>
  );
}
