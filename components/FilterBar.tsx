import Link from "next/link";
import type { BookQuery } from "@/lib/filters";
import { SORTS, SORT_LABELS, withParam, withSort } from "@/lib/filters";
import { STATUSES, statusLabel } from "@/lib/status";
import { routes } from "@/lib/routes";

function Pill({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded bg-gray-900 px-2 py-0.5 text-xs text-white"
          : "rounded px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100"
      }
    >
      {label}
    </Link>
  );
}

export function FilterBar({ query }: { query: BookQuery }) {
  return (
    <div className="mb-6 space-y-2">
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-xs text-gray-400">Status</span>
        <Pill
          href={routes.books(withParam(query, "status", null))}
          label="All"
          active={query.status === null}
        />
        {STATUSES.map((status) => (
          <Pill
            key={status}
            href={routes.books(withParam(query, "status", status))}
            label={statusLabel(status)}
            active={query.status === status}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-xs text-gray-400">Sort</span>
        {SORTS.map((sort) => (
          <Pill
            key={sort}
            href={routes.books(withSort(query, sort))}
            label={SORT_LABELS[sort]}
            active={query.sort === sort}
          />
        ))}
      </div>
    </div>
  );
}
