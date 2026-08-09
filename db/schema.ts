import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

export const authors = sqliteTable("authors", {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  slug: text().notNull().unique(),
  bio: text(),
  country: text(),
  bornIn: integer(),
});

export const books = sqliteTable(
  "books",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    title: text().notNull(),
    slug: text().notNull().unique(),
    authorId: integer()
      .notNull()
      .references(() => authors.id, { onDelete: "cascade" }),
    status: text().notNull().default("want-to-read"),
    rating: integer(),
    pageCount: integer(),
    summary: text(),
    addedAt: text().notNull(),
    finishedAt: text(),
  },
  (table) => [
    index("books_authorId_idx").on(table.authorId),
    index("books_status_idx").on(table.status),
  ],
);

export const notes = sqliteTable(
  "notes",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    bookId: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    body: text().notNull(),
    page: integer(),
    createdAt: text().notNull(),
  },
  (table) => [index("notes_bookId_idx").on(table.bookId)],
);

export const shelves = sqliteTable("shelves", {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  slug: text().notNull().unique(),
  description: text(),
  createdAt: text().notNull(),
});

export const booksToShelves = sqliteTable(
  "books_to_shelves",
  {
    bookId: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    shelfId: integer()
      .notNull()
      .references(() => shelves.id, { onDelete: "cascade" }),
    addedAt: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.bookId, table.shelfId] }),
    index("books_to_shelves_shelfId_idx").on(table.shelfId),
  ],
);

export const tags = sqliteTable("tags", {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  slug: text().notNull().unique(),
  color: text().notNull().default("slate"),
});

export const booksToTags = sqliteTable(
  "books_to_tags",
  {
    bookId: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    tagId: integer()
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.bookId, table.tagId] }),
    index("books_to_tags_tagId_idx").on(table.tagId),
  ],
);

export const readingSessions = sqliteTable(
  "reading_sessions",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    bookId: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    readOn: text().notNull(),
    startPage: integer().notNull(),
    endPage: integer().notNull(),
    minutes: integer(),
    createdAt: text().notNull(),
  },
  (table) => [
    index("reading_sessions_bookId_idx").on(table.bookId),
    index("reading_sessions_readOn_idx").on(table.readOn),
    unique("reading_sessions_bookId_readOn_startPage_unq").on(
      table.bookId,
      table.readOn,
      table.startPage,
    ),
  ],
);
