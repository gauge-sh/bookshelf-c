import { connection } from "next/server";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { TagList } from "@/components/TagList";
import { listTags } from "@/db/queries/tags";
import { pluralize } from "@/lib/format";

export default async function TagsPage() {
  await connection();

  const tags = await listTags();
  const used = tags.filter((tag) => tag.bookCount > 0);
  const unused = tags.filter((tag) => tag.bookCount === 0);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Tags"
        description={`${pluralize(tags.length, "tag")}, applied straight from a book page.`}
      />

      {tags.length === 0 ? (
        <EmptyState message="No tags yet. Add one from any book." />
      ) : (
        <div className="space-y-6">
          <TagList tags={used} />
          {unused.length > 0 ? (
            <div>
              <p className="mb-2 text-xs text-gray-400">Not on any book</p>
              <TagList tags={unused} />
            </div>
          ) : null}
        </div>
      )}
    </main>
  );
}
