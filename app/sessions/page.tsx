import { connection } from "next/server";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { SelectField } from "@/components/SelectField";
import { SessionTable } from "@/components/SessionTable";
import { StatGrid } from "@/components/StatGrid";
import { StatTile } from "@/components/StatTile";
import { SubmitButton } from "@/components/SubmitButton";
import { TextField } from "@/components/TextField";
import { logSession, removeSession } from "@/app/actions/sessions";
import { firstParam } from "@/app/actions/shared";
import {
  listLoggableBooks,
  listSessionDates,
  listSessions,
} from "@/db/queries/sessions";
import { currentDay } from "@/lib/dates";
import { formatMinutes, pluralize } from "@/lib/format";
import { totalMinutes, totalPages } from "@/lib/progress";
import { currentStreak } from "@/lib/stats";
import { statusLabel } from "@/lib/status";

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const error = firstParam((await searchParams).error);

  const [sessions, books, days] = await Promise.all([
    listSessions(60),
    listLoggableBooks(),
    listSessionDates(),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Reading log"
        description="One row per sitting. Pages are counted from where you stopped."
      />

      <Notice message={error} />

      <StatGrid>
        <StatTile label="Sessions" value={sessions.length} />
        <StatTile label="Pages" value={totalPages(sessions)} />
        <StatTile label="Time" value={formatMinutes(totalMinutes(sessions))} />
        <StatTile
          label="Streak"
          value={pluralize(currentStreak(days, currentDay()), "day")}
        />
      </StatGrid>

      <Section title="Log a session">
        {books.length === 0 ? (
          <p className="text-sm text-gray-500">Add a book first.</p>
        ) : (
          <form action={logSession} className="grid gap-3 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <SelectField
                label="Book"
                field="bookId"
                options={books.map((book) => ({
                  value: String(book.id),
                  label: `${book.title} — ${statusLabel(book.status)}`,
                }))}
              />
            </div>
            <TextField
              label="Date"
              field="readOn"
              type="date"
              defaultValue={currentDay()}
            />
            <TextField label="From" field="startPage" type="number" min={0} />
            <TextField label="To" field="endPage" type="number" min={0} />
            <TextField label="Minutes" field="minutes" type="number" min={0} />
            <div className="sm:col-span-5">
              <SubmitButton label="Log it" />
            </div>
          </form>
        )}
      </Section>

      <Section title="Recent sessions">
        <SessionTable
          sessions={sessions}
          renderAction={(session) => (
            <form action={removeSession}>
              <input type="hidden" name="id" value={session.id} />
              <SubmitButton label="Delete" variant="quiet" />
            </form>
          )}
        />
      </Section>
    </main>
  );
}
