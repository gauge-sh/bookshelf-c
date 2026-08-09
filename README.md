# Bookshelf

A personal reading tracker. Books, the people who wrote them, notes taken while
reading, named shelves, tags, and a dated log of what was read when.

Built with Next.js and Drizzle. Data lives in a local SQLite file (`local.db`)
next to the project — one reader, one machine, no accounts.

## Running it

```bash
npm install
npm run db:migrate    # apply the migrations in drizzle/ to local.db
npm run db:seed       # optional, fills the shelf with something to look at
npm run dev
```

Then open http://localhost:3000.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Layout

- `app/` — routes, all server components; `app/actions/` holds the writes
- `components/` — presentational only, no data fetching
- `db/` — schema, migrations, and every query in the app
- `lib/` — pure helpers: dates, progress maths, slugs, validation, formatting
- `tests/` — vitest, split into `lib/` and `db/`

## The one rule

**Nothing outside `db/` touches the database.** Pages and actions import async
functions from `db/queries/*` and get plain objects back. The driver is
synchronous, but the query functions are async anyway, so the boundary can move
to something that really is asynchronous without touching a single caller.

Types come from `db/` too — `import type { Book } from "@/db"`.

## Notes to self

- The database file is gitignored, so a fresh clone needs `db:migrate` first.
- Schema changes go in `db/schema.ts`, then `npm run db:generate` writes the
  migration. Never hand-edit a migration that has been applied.
- Reading progress is derived, never stored: a book's position is the furthest
  page any session reached, and a session's pages are the distance it covered.
- Search is `like` matching over titles, author names and note bodies. The
  library is small; that is enough.
- Pages call `connection()` before querying, so the synchronous driver never
  runs during a build.
