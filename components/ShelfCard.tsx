import Link from "next/link";
import type { ShelfSummary } from "@/db";
import { Card } from "./Card";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export function ShelfCard({ shelf }: { shelf: ShelfSummary }) {
  return (
    <Card>
      <Link href={routes.shelf(shelf.slug)} className="font-medium hover:underline">
        {shelf.name}
      </Link>
      <p className="mt-1 text-xs text-gray-500">{pluralize(shelf.bookCount, "book")}</p>
      {shelf.description ? (
        <p className="mt-2 text-sm text-gray-600">{shelf.description}</p>
      ) : null}
    </Card>
  );
}
