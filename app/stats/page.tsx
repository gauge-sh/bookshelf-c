import Link from "next/link";
import { connection } from "next/server";
import { BarChart } from "@/components/BarChart";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { Section } from "@/components/Section";
import { StatGrid } from "@/components/StatGrid";
import { StatTile } from "@/components/StatTile";
import { listSessionDates, listSessionsSince } from "@/db/queries/sessions";
import {
  finishedByMonth,
  libraryTotals,
  longestBooks,
  monthlyTotals,
  ratingCounts,
  statusCounts,
  topAuthorsByFinished,
} from "@/db/queries/stats";
import { currentDay, formatMonth, shiftDay } from "@/lib/dates";
import { formatCount, formatMinutes, pluralize } from "@/lib/format";
import { routes } from "@/lib/routes";
import { statusLabel } from "@/lib/status";
import {
  busiestDay,
  currentStreak,
  dailyAverage,
  fillDays,
  longestStreak,
  totalsByDay,
} from "@/lib/stats";

export default async function StatsPage() {
  await connection();

  const today = currentDay();
  const windowStart = shiftDay(today, -29);

  const [totals, months, statuses, ratings, finished, authors, longest, recent, days] =
    await Promise.all([
      libraryTotals(),
      monthlyTotals(),
      statusCounts(),
      ratingCounts(),
      finishedByMonth(),
      topAuthorsByFinished(5),
      longestBooks(5),
      listSessionsSince(windowStart),
      listSessionDates(),
    ]);

  const dailyTotals = fillDays(totalsByDay(recent), windowStart, today);
  const busiest = busiestDay(dailyTotals);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <PageHeader
        title="Stats"
        description="Everything here is counted from the reading log."
      />

      <StatGrid>
        <StatTile label="Books" value={formatCount(totals.books)} />
        <StatTile label="Pages logged" value={formatCount(totals.pagesRead)} />
        <StatTile label="Time logged" value={formatMinutes(totals.minutesRead)} />
        <StatTile
          label="Longest streak"
          value={pluralize(longestStreak(days), "day")}
          hint={`current ${pluralize(currentStreak(days, today), "day")}`}
        />
      </StatGrid>

      <Section title="Last 30 days">
        {recent.length === 0 ? (
          <EmptyState message="Nothing logged in the last month." />
        ) : (
          <>
            <BarChart
              bars={dailyTotals.map((total) => ({
                label: total.day.slice(8),
                value: total.pages,
              }))}
              unit=" pages"
            />
            <p className="mt-3 text-xs text-gray-500">
              {dailyAverage(recent, windowStart, today)} pages a day on average
              {busiest && busiest.pages > 0
                ? ` · best day ${busiest.day} with ${pluralize(busiest.pages, "page")}`
                : ""}
            </p>
          </>
        )}
      </Section>

      <Section title="By month">
        {months.length === 0 ? (
          <EmptyState message="No monthly totals yet." />
        ) : (
          <>
            <BarChart
              bars={months.map((month) => ({
                label: month.month.slice(5),
                value: month.pages,
              }))}
              unit=" pages"
            />
            <ul className="mt-4 divide-y divide-gray-100 text-sm">
              {[...months].reverse().map((month) => (
                <li key={month.month} className="flex justify-between py-2">
                  <span>{formatMonth(month.month)}</span>
                  <span className="text-gray-500">
                    {pluralize(month.pages, "page")} ·{" "}
                    {pluralize(month.sessions, "session")} ·{" "}
                    {formatMinutes(month.minutes)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <div className="grid gap-8 sm:grid-cols-2">
        <Section title="Shelf status">
          <ul className="divide-y divide-gray-100 text-sm">
            {statuses.map((entry) => (
              <li key={entry.status} className="flex justify-between py-2">
                <Link
                  href={routes.books(`?status=${entry.status}`)}
                  className="hover:underline"
                >
                  {statusLabel(entry.status)}
                </Link>
                <span className="text-gray-500">{entry.count}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Ratings">
          {ratings.length === 0 ? (
            <EmptyState message="Nothing rated yet." />
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {[...ratings]
                .sort((a, b) => b.rating - a.rating)
                .map((entry) => (
                  <li key={entry.rating} className="flex justify-between py-2">
                    <span className="text-amber-600">{"★".repeat(entry.rating)}</span>
                    <span className="text-gray-500">{entry.count}</span>
                  </li>
                ))}
            </ul>
          )}
        </Section>

        <Section title="Most finished">
          {authors.length === 0 ? (
            <EmptyState message="Finish something first." />
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {authors.map((author) => (
                <li key={author.slug} className="flex justify-between py-2">
                  <Link href={routes.author(author.slug)} className="hover:underline">
                    {author.name}
                  </Link>
                  <span className="text-gray-500">{author.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Longest books">
          {longest.length === 0 ? (
            <EmptyState message="No page counts recorded." />
          ) : (
            <ul className="divide-y divide-gray-100 text-sm">
              {longest.map((book) => (
                <li key={book.slug} className="flex justify-between py-2">
                  <Link href={routes.book(book.slug)} className="hover:underline">
                    {book.title}
                  </Link>
                  <span className="text-gray-500">{formatCount(book.pageCount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Books finished by month">
        {finished.length === 0 ? (
          <EmptyState message="Nothing finished yet." />
        ) : (
          <BarChart
            bars={finished.map((entry) => ({
              label: entry.month.slice(2),
              value: entry.count,
            }))}
          />
        )}
      </Section>
    </main>
  );
}
