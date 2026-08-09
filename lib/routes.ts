/** Every internal link in the app is built here, so renames stay cheap. */
export const routes = {
  home: () => "/",
  books: (query = "") => `/books${query}`,
  book: (slug: string) => `/books/${slug}`,
  editBook: (slug: string) => `/books/${slug}/edit`,
  newBook: () => "/books/new",
  authors: () => "/authors",
  author: (slug: string) => `/authors/${slug}`,
  newAuthor: () => "/authors/new",
  shelves: () => "/shelves",
  shelf: (slug: string) => `/shelves/${slug}`,
  newShelf: () => "/shelves/new",
  tags: () => "/tags",
  tag: (slug: string) => `/tags/${slug}`,
  sessions: () => "/sessions",
  stats: () => "/stats",
  search: (term = "") =>
    term ? `/search?q=${encodeURIComponent(term)}` : "/search",
};

export const NAV_LINKS = [
  { href: "/books", label: "Books" },
  { href: "/authors", label: "Authors" },
  { href: "/shelves", label: "Shelves" },
  { href: "/tags", label: "Tags" },
  { href: "/sessions", label: "Sessions" },
  { href: "/stats", label: "Stats" },
  { href: "/search", label: "Search" },
];
