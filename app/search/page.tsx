import Link from "next/link";
import { connection } from "next/server";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SearchField } from "@/components/SearchField";
import { Section } from "@/components/Section";
import { searchLibrary } from "@/db/queries/search";
import { firstValue } from "@/lib/filters";
import { pluralize } from "@/lib/format";
import { excerpt, normalizeTerm, splitOnTerm } from "@/lib/text";

function Highlighted({ value, term }: { value: string; term: string }) {
  return (
    <>
      {splitOnTerm(value, term).map((part, index) =>
        part.hit ? (
          <mark key={index} className="bg-amber-100">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

const GROUPS = [
  { kind: "book" as const, title: "Books" },
  { kind: "author" as const, title: "Authors" },
  { kind: "note" as const, title: "Notes" },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const term = normalizeTerm(firstValue((await searchParams).q));
  const hits = term ? await searchLibrary(term) : [];

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Search"
        description="Substring matching over titles, author names and note bodies."
      />

      <SearchField defaultValue={term} />

      {term === "" ? (
        <p className="mt-8 text-sm text-gray-500">Type something to search for.</p>
      ) : hits.length === 0 ? (
        <div className="mt-8">
          <EmptyState message={`Nothing matches "${term}".`} />
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-gray-400">
            {pluralize(hits.length, "match", "matches")}
          </p>

          {GROUPS.map((group) => {
            const groupHits = hits.filter((hit) => hit.kind === group.kind);
            if (groupHits.length === 0) return null;

            return (
              <Section key={group.kind} title={group.title}>
                <ul className="divide-y divide-gray-200">
                  {groupHits.map((hit) => (
                    <li key={`${hit.kind}-${hit.id}`} className="py-3">
                      <Link href={hit.href} className="hover:underline">
                        <Highlighted
                          value={
                            hit.kind === "note" ? excerpt(hit.title, term) : hit.title
                          }
                          term={term}
                        />
                      </Link>
                      <p className="mt-1 text-xs text-gray-500">{hit.subtitle}</p>
                    </li>
                  ))}
                </ul>
              </Section>
            );
          })}
        </>
      )}
    </main>
  );
}
