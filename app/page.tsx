import Link from "next/link";
import { connection } from "next/server";
import { BookList } from "@/components/BookList";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SearchField } from "@/components/SearchField";
import { Section } from "@/components/Section";
import { StatGrid } from "@/components/StatGrid";
import { StatTile } from "@/components/StatTile";
import { listBooksByStatus, listRecentBooks } from "@/db/queries/books";
import { listRecentNotes } from "@/db/queries/notes";
import { listSessionDates } from "@/db/queries/sessions";
import { libraryTotals } from "@/db/queries/stats";
import { currentDay, formatDate } from "@/lib/dates";
import { formatCount, pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";
import { currentStreak } from "@/lib/stats";

export default async function Home() {
  await connection();

  const [totals, reading, recent, notes, sessionDays] = await Promise.all([
    libraryTotals(),
    listBooksByStatus("reading"),
    listRecentBooks(5),
    listRecentNotes(4),
    listSessionDates(),
  ]);

  const streak = currentStreak(sessionDays, currentDay());

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Bookshelf"
        description="Everything on the shelf, and what happened to it."
        action={
          <Link href={routes.newBook()} className="underline">
            Add a book
          </Link>
        }
      />

      <SearchField />

      <div className="mt-8">
        <StatGrid>
          <StatTile label="Books" value={formatCount(totals.books)} />
          <StatTile label="Reading now" value={reading.length} />
          <StatTile
            label="Pages logged"
            value={formatCount(totals.pagesRead)}
            hint={pluralize(totals.sessions, "session")}
          />
          <StatTile
            label="Streak"
            value={streak === 0 ? "—" : pluralize(streak, "day")}
            hint={sessionDays[0] ? `last read ${formatDate(sessionDays[0])}` : undefined}
          />
        </StatGrid>
      </div>

      <Section
        title="Reading now"
        action={
          <Link href={routes.books("?status=reading")} className="underline">
            All in progress
          </Link>
        }
      >
        <BookList books={reading} empty="Nothing in progress. Pick something off the shelf." />
      </Section>

      <Section
        title="Recently added"
        action={
          <Link href={routes.books()} className="underline">
            All books
          </Link>
        }
      >
        <BookList books={recent} empty="The shelf is empty." />
      </Section>

      <Section title="Latest notes">
        {notes.length === 0 ? (
          <EmptyState message="No notes written yet." />
        ) : (
          <ul className="divide-y divide-gray-200">
            {notes.map((note) => (
              <li key={note.id} className="py-3">
                <p className="text-sm text-gray-800">{note.body}</p>
                <p className="mt-1 text-xs text-gray-500">
                  <Link href={routes.book(note.bookSlug)} className="hover:underline">
                    {note.bookTitle}
                  </Link>
                  {note.page ? `, p.${note.page}` : ""} · {formatDate(note.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}
