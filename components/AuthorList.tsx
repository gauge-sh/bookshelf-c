import type { AuthorSummary } from "@/db";
import { AuthorCard } from "./AuthorCard";
import { EmptyState } from "./EmptyState";

export function AuthorList({ authors }: { authors: AuthorSummary[] }) {
  if (authors.length === 0) {
    return <EmptyState message="No authors yet — they appear as you add books." />;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {authors.map((author) => (
        <AuthorCard key={author.id} author={author} />
      ))}
    </div>
  );
}
