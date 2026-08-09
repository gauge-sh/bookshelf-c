import Link from "next/link";
import { tagClasses } from "@/lib/colors";
import { routes } from "@/lib/routes";

export function TagPill({
  name,
  slug,
  color,
  count,
}: {
  name: string;
  slug: string;
  color: string;
  count?: number;
}) {
  return (
    <Link
      href={routes.tag(slug)}
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs ring-1 ring-inset ${tagClasses(color)}`}
    >
      {name}
      {count === undefined ? null : <span className="opacity-60">{count}</span>}
    </Link>
  );
}
