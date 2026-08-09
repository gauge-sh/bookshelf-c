import Link from "next/link";
import type { AuthorSummary } from "@/db";
import { Card } from "./Card";
import { formatCount, pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export function AuthorCard({ author }: { author: AuthorSummary }) {
  return (
    <Card>
      <Link href={routes.author(author.slug)} className="font-medium hover:underline">
        {author.name}
      </Link>
      <p className="mt-1 text-xs text-gray-500">
        {pluralize(author.bookCount, "book")}
        {author.finishedCount > 0
          ? ` · ${formatCount(author.finishedCount)} finished`
          : ""}
        {author.averageRating !== null ? ` · avg ${author.averageRating}` : ""}
      </p>
      {author.country || author.bornIn ? (
        <p className="mt-1 text-xs text-gray-400">
          {[author.country, author.bornIn].filter(Boolean).join(" · ")}
        </p>
      ) : null}
    </Card>
  );
}
