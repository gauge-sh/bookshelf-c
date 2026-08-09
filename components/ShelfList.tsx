import type { ShelfSummary } from "@/db";
import { EmptyState } from "./EmptyState";
import { ShelfCard } from "./ShelfCard";

export function ShelfList({ shelves }: { shelves: ShelfSummary[] }) {
  if (shelves.length === 0) {
    return <EmptyState message="No shelves yet. Make one to group books however you like." />;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {shelves.map((shelf) => (
        <ShelfCard key={shelf.id} shelf={shelf} />
      ))}
    </div>
  );
}
