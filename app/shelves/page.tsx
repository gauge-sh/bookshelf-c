import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/PageHeader";
import { ShelfList } from "@/components/ShelfList";
import { listShelves } from "@/db/queries/shelves";
import { pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";

export default async function ShelvesPage() {
  await connection();

  const shelves = await listShelves();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Shelves"
        description={`${pluralize(shelves.length, "shelf", "shelves")} — a book can sit on as many as you like.`}
        action={
          <Link href={routes.newShelf()} className="underline">
            New shelf
          </Link>
        }
      />
      <ShelfList shelves={shelves} />
    </main>
  );
}
