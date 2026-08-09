import type { Tag, TagSummary } from "@/db";
import { TagPill } from "./TagPill";

export function TagList({ tags }: { tags: (Tag | TagSummary)[] }) {
  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <TagPill
          key={tag.id}
          name={tag.name}
          slug={tag.slug}
          color={tag.color}
          count={"bookCount" in tag ? tag.bookCount : undefined}
        />
      ))}
    </div>
  );
}
