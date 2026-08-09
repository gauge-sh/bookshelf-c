import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BackLink } from "@/components/BackLink";
import { Notice } from "@/components/Notice";
import { NoteList } from "@/components/NoteList";
import { PageHeader } from "@/components/PageHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { RatingStars } from "@/components/RatingStars";
import { Section } from "@/components/Section";
import { SelectField } from "@/components/SelectField";
import { StatusBadge } from "@/components/StatusBadge";
import { SubmitButton } from "@/components/SubmitButton";
import { TagList } from "@/components/TagList";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { changeStatus, removeBook } from "@/app/actions/books";
import { addNote, removeNote } from "@/app/actions/notes";
import { logSession } from "@/app/actions/sessions";
import { shelveBook, unshelveBook } from "@/app/actions/shelves";
import { addTagToBook, removeTagFromBook } from "@/app/actions/tags";
import { firstParam } from "@/app/actions/shared";
import { getBookDetail } from "@/db/queries/books";
import { listShelvesWithout } from "@/db/queries/shelves";
import { currentDay, formatDate } from "@/lib/dates";
import { formatCount, formatMinutes, pluralize } from "@/lib/format";
import {
  minutesRemaining,
  pagesInSession,
  pagesRemaining,
  progressPercent,
  sessionsRemaining,
  totalMinutes,
  totalPages,
} from "@/lib/progress";
import { routes } from "@/lib/routes";
import { STATUSES, statusLabel } from "@/lib/status";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  const { slug } = await params;
  const book = await getBookDetail(slug);
  if (!book) notFound();

  const error = firstParam((await searchParams).error);
  const shelvesToAdd = await listShelvesWithout(book.id);

  const progress = progressPercent(book.furthestPage, book.pageCount);
  const remaining = pagesRemaining(book.furthestPage, book.pageCount);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <BackLink href={routes.books()} label="All books" />

      <div className="mt-6">
        <Notice message={error} />
      </div>

      <PageHeader
        title={book.title}
        description={book.summary ?? undefined}
        action={
          <Link href={routes.editBook(book.slug)} className="underline">
            Edit
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
        <StatusBadge status={book.status} />
        <Link href={routes.author(book.authorSlug)} className="hover:underline">
          {book.authorName}
        </Link>
        {book.pageCount ? <span>{formatCount(book.pageCount)} pages</span> : null}
        <RatingStars rating={book.rating} showEmpty />
        <span className="text-xs text-gray-400">added {formatDate(book.addedAt)}</span>
        {book.finishedAt ? (
          <span className="text-xs text-gray-400">
            finished {formatDate(book.finishedAt)}
          </span>
        ) : null}
      </div>

      <ProgressBar value={progress} label={`p.${book.furthestPage}`} />

      {remaining !== null && remaining > 0 ? (
        <p className="mt-2 text-xs text-gray-500">
          {pluralize(remaining, "page")} left
          {sessionsRemaining(book.sessions, book.pageCount) !== null
            ? ` · about ${pluralize(
                sessionsRemaining(book.sessions, book.pageCount) ?? 0,
                "more session",
              )}`
            : ""}
          {minutesRemaining(book.sessions, book.pageCount) !== null
            ? ` · ${formatMinutes(minutesRemaining(book.sessions, book.pageCount))} at this pace`
            : ""}
        </p>
      ) : null}

      <form action={changeStatus} className="mt-6 flex items-end gap-2">
        <input type="hidden" name="id" value={book.id} />
        <SelectField
          label="Status"
          field="status"
          defaultValue={book.status}
          options={STATUSES.map((status) => ({
            value: status,
            label: statusLabel(status),
          }))}
        />
        <div className="pb-0.5">
          <SubmitButton label="Update" />
        </div>
      </form>

      <Section title="Tags">
        <TagList tags={book.tags} />
        {book.tags.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {book.tags.map((tag) => (
              <form key={tag.id} action={removeTagFromBook}>
                <input type="hidden" name="bookId" value={book.id} />
                <input type="hidden" name="tagId" value={tag.id} />
                <SubmitButton label={`Remove ${tag.name}`} variant="quiet" />
              </form>
            ))}
          </div>
        ) : null}

        <form action={addTagToBook} className="mt-3 flex items-end gap-2">
          <input type="hidden" name="bookId" value={book.id} />
          <TextField label="Add a tag" field="tagName" placeholder="essays" />
          <div className="pb-0.5">
            <SubmitButton label="Add" />
          </div>
        </form>
      </Section>

      <Section title="Shelves">
        {book.shelves.length === 0 ? (
          <p className="text-sm text-gray-500">Not on a shelf.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {book.shelves.map((shelf) => (
              <li key={shelf.id} className="flex items-center gap-3">
                <Link href={routes.shelf(shelf.slug)} className="hover:underline">
                  {shelf.name}
                </Link>
                <form action={unshelveBook}>
                  <input type="hidden" name="bookId" value={book.id} />
                  <input type="hidden" name="shelfId" value={shelf.id} />
                  <input type="hidden" name="shelfSlug" value={shelf.slug} />
                  <SubmitButton label="Take off" variant="quiet" />
                </form>
              </li>
            ))}
          </ul>
        )}

        {shelvesToAdd.length > 0 ? (
          <form action={shelveBook} className="mt-3 flex items-end gap-2">
            <input type="hidden" name="bookId" value={book.id} />
            <SelectField
              label="Put on a shelf"
              field="shelfId"
              options={shelvesToAdd.map((shelf) => ({
                value: String(shelf.id),
                label: shelf.name,
              }))}
            />
            <div className="pb-0.5">
              <SubmitButton label="Add" />
            </div>
          </form>
        ) : null}
      </Section>

      <Section title={`Notes (${book.notes.length})`}>
        <NoteList
          notes={book.notes}
          renderAction={(note) => (
            <form action={removeNote}>
              <input type="hidden" name="id" value={note.id} />
              <SubmitButton label="Delete" variant="quiet" />
            </form>
          )}
        />

        <form action={addNote} className="mt-4 space-y-2">
          <input type="hidden" name="bookId" value={book.id} />
          <TextAreaField label="New note" field="body" placeholder="What stood out?" />
          <div className="flex items-end gap-2">
            <TextField label="Page" field="page" type="number" min={0} />
            <div className="pb-0.5">
              <SubmitButton label="Save note" />
            </div>
          </div>
        </form>
      </Section>

      <Section title="Reading log">
        {book.sessions.length === 0 ? (
          <p className="text-sm text-gray-500">No sessions logged for this book.</p>
        ) : (
          <>
            <p className="mb-2 text-xs text-gray-500">
              {pluralize(book.sessions.length, "session")} ·{" "}
              {pluralize(totalPages(book.sessions), "page")} ·{" "}
              {formatMinutes(totalMinutes(book.sessions))}
            </p>
            <ul className="divide-y divide-gray-100 text-sm">
              {book.sessions.map((session) => (
                <li key={session.id} className="flex justify-between gap-3 py-2">
                  <span className="text-gray-500">{formatDate(session.readOn)}</span>
                  <span>
                    {pagesInSession(session)} pages{" "}
                    <span className="text-xs text-gray-400">
                      ({session.startPage}–{session.endPage})
                    </span>
                  </span>
                  <span className="text-gray-500">{formatMinutes(session.minutes)}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <form action={logSession} className="mt-4 grid gap-2 sm:grid-cols-4">
          <input type="hidden" name="bookId" value={book.id} />
          <input type="hidden" name="returnTo" value={routes.book(book.slug)} />
          <TextField
            label="Date"
            field="readOn"
            type="date"
            defaultValue={currentDay()}
          />
          <TextField
            label="From page"
            field="startPage"
            type="number"
            min={0}
            defaultValue={book.furthestPage}
          />
          <TextField label="To page" field="endPage" type="number" min={0} />
          <TextField label="Minutes" field="minutes" type="number" min={0} />
          <div className="sm:col-span-4">
            <SubmitButton label="Log session" />
          </div>
        </form>
      </Section>

      <Section title="Remove">
        <form action={removeBook}>
          <input type="hidden" name="id" value={book.id} />
          <SubmitButton label="Delete this book and its notes" variant="quiet" />
        </form>
      </Section>
    </main>
  );
}
