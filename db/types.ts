import type {
  authors,
  books,
  booksToShelves,
  booksToTags,
  notes,
  readingSessions,
  shelves,
  tags,
} from "./schema";

export type Author = typeof authors.$inferSelect;
export type NewAuthor = typeof authors.$inferInsert;

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;

export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;

export type Shelf = typeof shelves.$inferSelect;
export type NewShelf = typeof shelves.$inferInsert;

export type Tag = typeof tags.$inferSelect;
export type NewTag = typeof tags.$inferInsert;

export type ReadingSession = typeof readingSessions.$inferSelect;
export type NewReadingSession = typeof readingSessions.$inferInsert;

export type BookShelfLink = typeof booksToShelves.$inferSelect;
export type BookTagLink = typeof booksToTags.$inferSelect;

/** A book plus the fields every list view needs to render a row. */
export type BookSummary = Book & {
  authorName: string;
  authorSlug: string;
  /** Highest page reached across all logged sessions, 0 if none. */
  furthestPage: number;
};

/** Everything the book detail page renders. */
export type BookDetail = BookSummary & {
  author: Author;
  notes: Note[];
  shelves: Shelf[];
  tags: Tag[];
  sessions: ReadingSession[];
};

export type AuthorSummary = Author & {
  bookCount: number;
  finishedCount: number;
  averageRating: number | null;
};

export type ShelfSummary = Shelf & {
  bookCount: number;
};

export type TagSummary = Tag & {
  bookCount: number;
};

export type SessionWithBook = ReadingSession & {
  bookTitle: string;
  bookSlug: string;
  authorName: string;
};

/** One calendar month of reading activity, oldest first. */
export type MonthlyTotal = {
  month: string;
  pages: number;
  minutes: number;
  sessions: number;
};

export type StatusCount = {
  status: string;
  count: number;
};

export type RatingCount = {
  rating: number;
  count: number;
};

export type LibraryTotals = {
  books: number;
  authors: number;
  notes: number;
  shelves: number;
  tags: number;
  sessions: number;
  pagesRead: number;
  minutesRead: number;
};

export type SearchHit = {
  kind: "book" | "author" | "note";
  id: number;
  title: string;
  subtitle: string;
  href: string;
};
