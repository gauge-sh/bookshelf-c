/**
 * The public surface of the data layer.
 *
 * Everything the rest of the app knows about persistence comes from here or
 * from `db/queries/*`. Nothing outside this directory talks to the driver.
 */
export type {
  Author,
  AuthorSummary,
  Book,
  BookDetail,
  BookShelfLink,
  BookSummary,
  BookTagLink,
  LibraryTotals,
  MonthlyTotal,
  NewAuthor,
  NewBook,
  NewNote,
  NewReadingSession,
  NewShelf,
  NewTag,
  Note,
  RatingCount,
  ReadingSession,
  SearchHit,
  SessionWithBook,
  Shelf,
  ShelfSummary,
  StatusCount,
  Tag,
  TagSummary,
} from "./types";
