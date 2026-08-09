import { getDb } from "./client";
import {
  authors,
  books,
  booksToShelves,
  booksToTags,
  notes,
  readingSessions,
  shelves,
  tags,
} from "./schema";
import { slugify } from "@/lib/slug";

const today = new Date("2026-07-22T09:00:00Z");

function daysAgo(n: number) {
  return new Date(today.getTime() - n * 86_400_000).toISOString();
}

function dayOnly(n: number) {
  return daysAgo(n).slice(0, 10);
}

const seedAuthors = [
  {
    name: "Ursula K. Le Guin",
    country: "United States",
    bornIn: 1929,
    bio: "Wrote about anthropology as much as about spaceships.",
  },
  {
    name: "Susanna Clarke",
    country: "United Kingdom",
    bornIn: 1959,
    bio: "Two novels, fifteen years apart, both about houses that are bigger inside.",
  },
  {
    name: "Carlo Rovelli",
    country: "Italy",
    bornIn: 1956,
    bio: "A physicist who writes like an essayist.",
  },
  {
    name: "Emily St. John Mandel",
    country: "Canada",
    bornIn: 1979,
    bio: null,
  },
  {
    name: "Italo Calvino",
    country: "Italy",
    bornIn: 1923,
    bio: "Structures first, plot second.",
  },
  {
    name: "Octavia E. Butler",
    country: "United States",
    bornIn: 1947,
    bio: "Unsentimental about power.",
  },
  {
    name: "Annie Dillard",
    country: "United States",
    bornIn: 1945,
    bio: null,
  },
  {
    name: "Jorge Luis Borges",
    country: "Argentina",
    bornIn: 1899,
    bio: "Short, dense, endlessly reread.",
  },
];

type SeedBook = {
  title: string;
  author: string;
  status: string;
  rating: number | null;
  pageCount: number | null;
  summary: string | null;
  addedDaysAgo: number;
  finishedDaysAgo: number | null;
  shelves: string[];
  tags: string[];
};

const seedBooksData: SeedBook[] = [
  {
    title: "The Left Hand of Darkness",
    author: "Ursula K. Le Guin",
    status: "finished",
    rating: 5,
    pageCount: 304,
    summary: "An envoy on a world without fixed gender, mostly walking.",
    addedDaysAgo: 300,
    finishedDaysAgo: 268,
    shelves: ["Winter reading", "Favourites"],
    tags: ["science fiction", "reread"],
  },
  {
    title: "The Dispossessed",
    author: "Ursula K. Le Guin",
    status: "reading",
    rating: null,
    pageCount: 387,
    summary: "Two planets, one wall, argued out patiently.",
    addedDaysAgo: 40,
    finishedDaysAgo: null,
    shelves: ["Favourites"],
    tags: ["science fiction", "politics"],
  },
  {
    title: "A Wizard of Earthsea",
    author: "Ursula K. Le Guin",
    status: "finished",
    rating: 4,
    pageCount: 183,
    summary: null,
    addedDaysAgo: 420,
    finishedDaysAgo: 405,
    shelves: [],
    tags: ["fantasy"],
  },
  {
    title: "Piranesi",
    author: "Susanna Clarke",
    status: "finished",
    rating: 5,
    pageCount: 245,
    summary: "A house, a tide, and a very careful narrator.",
    addedDaysAgo: 120,
    finishedDaysAgo: 96,
    shelves: ["Favourites"],
    tags: ["fantasy", "quiet"],
  },
  {
    title: "Jonathan Strange & Mr Norrell",
    author: "Susanna Clarke",
    status: "want-to-read",
    rating: null,
    pageCount: 1006,
    summary: "The long one. Saving it for a holiday.",
    addedDaysAgo: 95,
    finishedDaysAgo: null,
    shelves: ["Someday"],
    tags: ["fantasy", "doorstop"],
  },
  {
    title: "The Order of Time",
    author: "Carlo Rovelli",
    status: "reading",
    rating: null,
    pageCount: 240,
    summary: null,
    addedDaysAgo: 30,
    finishedDaysAgo: null,
    shelves: ["Desk pile"],
    tags: ["science", "essays"],
  },
  {
    title: "Seven Brief Lessons on Physics",
    author: "Carlo Rovelli",
    status: "finished",
    rating: 4,
    pageCount: 96,
    summary: "Read it in one sitting on a train.",
    addedDaysAgo: 210,
    finishedDaysAgo: 208,
    shelves: [],
    tags: ["science"],
  },
  {
    title: "Station Eleven",
    author: "Emily St. John Mandel",
    status: "finished",
    rating: 4,
    pageCount: 333,
    summary: null,
    addedDaysAgo: 180,
    finishedDaysAgo: 160,
    shelves: ["Winter reading"],
    tags: ["science fiction"],
  },
  {
    title: "Sea of Tranquility",
    author: "Emily St. John Mandel",
    status: "want-to-read",
    rating: null,
    pageCount: 255,
    summary: null,
    addedDaysAgo: 14,
    finishedDaysAgo: null,
    shelves: ["Someday"],
    tags: ["science fiction"],
  },
  {
    title: "Invisible Cities",
    author: "Italo Calvino",
    status: "finished",
    rating: 5,
    pageCount: 165,
    summary: "Fifty-five cities, one argument about description.",
    addedDaysAgo: 500,
    finishedDaysAgo: 470,
    shelves: ["Favourites", "Desk pile"],
    tags: ["quiet", "reread"],
  },
  {
    title: "If on a winter's night a traveler",
    author: "Italo Calvino",
    status: "abandoned",
    rating: 2,
    pageCount: 260,
    summary: "Put it down at the fourth false start and never went back.",
    addedDaysAgo: 330,
    finishedDaysAgo: null,
    shelves: [],
    tags: [],
  },
  {
    title: "Kindred",
    author: "Octavia E. Butler",
    status: "finished",
    rating: 5,
    pageCount: 287,
    summary: null,
    addedDaysAgo: 260,
    finishedDaysAgo: 240,
    shelves: ["Favourites"],
    tags: ["science fiction"],
  },
  {
    title: "Parable of the Sower",
    author: "Octavia E. Butler",
    status: "reading",
    rating: null,
    pageCount: 329,
    summary: null,
    addedDaysAgo: 21,
    finishedDaysAgo: null,
    shelves: ["Desk pile"],
    tags: ["science fiction", "politics"],
  },
  {
    title: "Pilgrim at Tinker Creek",
    author: "Annie Dillard",
    status: "want-to-read",
    rating: null,
    pageCount: 290,
    summary: null,
    addedDaysAgo: 9,
    finishedDaysAgo: null,
    shelves: ["Someday"],
    tags: ["essays", "quiet"],
  },
  {
    title: "The Writing Life",
    author: "Annie Dillard",
    status: "finished",
    rating: 3,
    pageCount: 111,
    summary: null,
    addedDaysAgo: 150,
    finishedDaysAgo: 144,
    shelves: [],
    tags: ["essays"],
  },
  {
    title: "Ficciones",
    author: "Jorge Luis Borges",
    status: "reading",
    rating: null,
    pageCount: 174,
    summary: "Going one story at a time, out of order.",
    addedDaysAgo: 65,
    finishedDaysAgo: null,
    shelves: ["Desk pile", "Favourites"],
    tags: ["reread", "quiet"],
  },
  {
    title: "Labyrinths",
    author: "Jorge Luis Borges",
    status: "want-to-read",
    rating: null,
    pageCount: 256,
    summary: null,
    addedDaysAgo: 5,
    finishedDaysAgo: null,
    shelves: [],
    tags: [],
  },
  {
    title: "The Lathe of Heaven",
    author: "Ursula K. Le Guin",
    status: "want-to-read",
    rating: null,
    pageCount: 184,
    summary: null,
    addedDaysAgo: 3,
    finishedDaysAgo: null,
    shelves: ["Someday"],
    tags: ["science fiction"],
  },
];

const seedShelves = [
  { name: "Favourites", description: "The ones I push on other people." },
  { name: "Winter reading", description: "Cold books for cold months." },
  { name: "Desk pile", description: "Physically on the desk right now." },
  { name: "Someday", description: "No pressure, no plan." },
];

const seedTags = [
  { name: "science fiction", color: "indigo" },
  { name: "fantasy", color: "violet" },
  { name: "science", color: "sky" },
  { name: "essays", color: "amber" },
  { name: "politics", color: "rose" },
  { name: "quiet", color: "emerald" },
  { name: "reread", color: "slate" },
  { name: "doorstop", color: "stone" },
];

const seedNotes: Record<string, { body: string; page: number | null; daysAgo: number }[]> =
  {
    "The Left Hand of Darkness": [
      {
        body: "The winter setting does so much work here — the cold is the plot.",
        page: 48,
        daysAgo: 290,
      },
      { body: "Ended up rereading the last three chapters.", page: null, daysAgo: 270 },
    ],
    Piranesi: [
      { body: "Keeping a list of the statues as they come up.", page: 32, daysAgo: 118 },
      { body: "The diary format pays off completely around p.140.", page: 140, daysAgo: 104 },
    ],
    "Invisible Cities": [
      { body: "Read three cities a night, no more.", page: null, daysAgo: 480 },
    ],
    "The Dispossessed": [
      { body: "Chapter alternation is doing the argument, not the dialogue.", page: 92, daysAgo: 12 },
    ],
    Ficciones: [
      { body: "The Library of Babel still the best of them.", page: 51, daysAgo: 30 },
    ],
    "Parable of the Sower": [
      { body: "The dated journal entries make the drift feel inevitable.", page: 60, daysAgo: 8 },
    ],
  };

type SeedSession = {
  title: string;
  daysAgo: number;
  startPage: number;
  endPage: number;
  minutes: number | null;
};

const seedSessions: SeedSession[] = [
  { title: "The Dispossessed", daysAgo: 12, startPage: 1, endPage: 34, minutes: 45 },
  { title: "The Dispossessed", daysAgo: 11, startPage: 34, endPage: 71, minutes: 50 },
  { title: "The Dispossessed", daysAgo: 9, startPage: 71, endPage: 108, minutes: 55 },
  { title: "The Dispossessed", daysAgo: 8, startPage: 108, endPage: 140, minutes: 40 },
  { title: "The Dispossessed", daysAgo: 6, startPage: 140, endPage: 186, minutes: 65 },
  { title: "The Dispossessed", daysAgo: 2, startPage: 186, endPage: 219, minutes: 40 },
  { title: "The Order of Time", daysAgo: 10, startPage: 1, endPage: 28, minutes: 35 },
  { title: "The Order of Time", daysAgo: 7, startPage: 28, endPage: 62, minutes: 40 },
  { title: "The Order of Time", daysAgo: 3, startPage: 62, endPage: 88, minutes: 30 },
  { title: "Ficciones", daysAgo: 30, startPage: 1, endPage: 22, minutes: 25 },
  { title: "Ficciones", daysAgo: 24, startPage: 22, endPage: 51, minutes: 35 },
  { title: "Ficciones", daysAgo: 15, startPage: 51, endPage: 74, minutes: 30 },
  { title: "Ficciones", daysAgo: 4, startPage: 74, endPage: 96, minutes: null },
  { title: "Parable of the Sower", daysAgo: 9, startPage: 1, endPage: 30, minutes: 40 },
  { title: "Parable of the Sower", daysAgo: 8, startPage: 30, endPage: 60, minutes: 42 },
  { title: "Parable of the Sower", daysAgo: 5, startPage: 60, endPage: 104, minutes: 60 },
  { title: "Parable of the Sower", daysAgo: 1, startPage: 104, endPage: 133, minutes: 38 },
  { title: "Piranesi", daysAgo: 110, startPage: 1, endPage: 60, minutes: 70 },
  { title: "Piranesi", daysAgo: 108, startPage: 60, endPage: 140, minutes: 85 },
  { title: "Piranesi", daysAgo: 105, startPage: 140, endPage: 210, minutes: 75 },
  { title: "Piranesi", daysAgo: 96, startPage: 210, endPage: 245, minutes: 40 },
  { title: "Station Eleven", daysAgo: 170, startPage: 1, endPage: 90, minutes: 95 },
  { title: "Station Eleven", daysAgo: 165, startPage: 90, endPage: 210, minutes: 120 },
  { title: "Station Eleven", daysAgo: 160, startPage: 210, endPage: 333, minutes: 130 },
];

function main() {
  const db = getDb();

  db.delete(booksToTags).run();
  db.delete(booksToShelves).run();
  db.delete(readingSessions).run();
  db.delete(notes).run();
  db.delete(books).run();
  db.delete(tags).run();
  db.delete(shelves).run();
  db.delete(authors).run();

  const authorIds = new Map<string, number>();
  for (const author of seedAuthors) {
    const row = db
      .insert(authors)
      .values({ ...author, slug: slugify(author.name) })
      .returning()
      .get();
    authorIds.set(author.name, row.id);
  }

  const shelfIds = new Map<string, number>();
  for (const shelf of seedShelves) {
    const row = db
      .insert(shelves)
      .values({
        ...shelf,
        slug: slugify(shelf.name),
        createdAt: daysAgo(365),
      })
      .returning()
      .get();
    shelfIds.set(shelf.name, row.id);
  }

  const tagIds = new Map<string, number>();
  for (const tag of seedTags) {
    const row = db
      .insert(tags)
      .values({ ...tag, slug: slugify(tag.name) })
      .returning()
      .get();
    tagIds.set(tag.name, row.id);
  }

  const bookIds = new Map<string, number>();
  for (const book of seedBooksData) {
    const authorId = authorIds.get(book.author);
    if (!authorId) throw new Error(`unknown author: ${book.author}`);

    const row = db
      .insert(books)
      .values({
        title: book.title,
        slug: slugify(book.title),
        authorId,
        status: book.status,
        rating: book.rating,
        pageCount: book.pageCount,
        summary: book.summary,
        addedAt: daysAgo(book.addedDaysAgo),
        finishedAt:
          book.finishedDaysAgo === null ? null : daysAgo(book.finishedDaysAgo),
      })
      .returning()
      .get();

    bookIds.set(book.title, row.id);

    for (const shelfName of book.shelves) {
      const shelfId = shelfIds.get(shelfName);
      if (!shelfId) throw new Error(`unknown shelf: ${shelfName}`);
      db.insert(booksToShelves)
        .values({ bookId: row.id, shelfId, addedAt: daysAgo(book.addedDaysAgo) })
        .run();
    }

    for (const tagName of book.tags) {
      const tagId = tagIds.get(tagName);
      if (!tagId) throw new Error(`unknown tag: ${tagName}`);
      db.insert(booksToTags).values({ bookId: row.id, tagId }).run();
    }
  }

  for (const [title, entries] of Object.entries(seedNotes)) {
    const bookId = bookIds.get(title);
    if (!bookId) throw new Error(`note for unknown book: ${title}`);

    for (const note of entries) {
      db.insert(notes)
        .values({
          bookId,
          body: note.body,
          page: note.page,
          createdAt: daysAgo(note.daysAgo),
        })
        .run();
    }
  }

  for (const session of seedSessions) {
    const bookId = bookIds.get(session.title);
    if (!bookId) throw new Error(`session for unknown book: ${session.title}`);

    db.insert(readingSessions)
      .values({
        bookId,
        readOn: dayOnly(session.daysAgo),
        startPage: session.startPage,
        endPage: session.endPage,
        minutes: session.minutes,
        createdAt: daysAgo(session.daysAgo),
      })
      .run();
  }

  console.log(
    `Seeded ${seedAuthors.length} authors, ${seedBooksData.length} books, ` +
      `${seedSessions.length} reading sessions.`,
  );
}

main();
