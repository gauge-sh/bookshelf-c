CREATE TABLE `authors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`bio` text,
	`country` text,
	`bornIn` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `authors_slug_unique` ON `authors` (`slug`);--> statement-breakpoint
CREATE TABLE `books` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`authorId` integer NOT NULL,
	`status` text DEFAULT 'want-to-read' NOT NULL,
	`rating` integer,
	`pageCount` integer,
	`summary` text,
	`addedAt` text NOT NULL,
	`finishedAt` text,
	FOREIGN KEY (`authorId`) REFERENCES `authors`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `books_slug_unique` ON `books` (`slug`);--> statement-breakpoint
CREATE INDEX `books_authorId_idx` ON `books` (`authorId`);--> statement-breakpoint
CREATE INDEX `books_status_idx` ON `books` (`status`);--> statement-breakpoint
CREATE TABLE `books_to_shelves` (
	`bookId` integer NOT NULL,
	`shelfId` integer NOT NULL,
	`addedAt` text NOT NULL,
	PRIMARY KEY(`bookId`, `shelfId`),
	FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`shelfId`) REFERENCES `shelves`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `books_to_shelves_shelfId_idx` ON `books_to_shelves` (`shelfId`);--> statement-breakpoint
CREATE TABLE `books_to_tags` (
	`bookId` integer NOT NULL,
	`tagId` integer NOT NULL,
	PRIMARY KEY(`bookId`, `tagId`),
	FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tagId`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `books_to_tags_tagId_idx` ON `books_to_tags` (`tagId`);--> statement-breakpoint
CREATE TABLE `notes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`bookId` integer NOT NULL,
	`body` text NOT NULL,
	`page` integer,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `notes_bookId_idx` ON `notes` (`bookId`);--> statement-breakpoint
CREATE TABLE `reading_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`bookId` integer NOT NULL,
	`readOn` text NOT NULL,
	`startPage` integer NOT NULL,
	`endPage` integer NOT NULL,
	`minutes` integer,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`bookId`) REFERENCES `books`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `reading_sessions_bookId_idx` ON `reading_sessions` (`bookId`);--> statement-breakpoint
CREATE INDEX `reading_sessions_readOn_idx` ON `reading_sessions` (`readOn`);--> statement-breakpoint
CREATE UNIQUE INDEX `reading_sessions_bookId_readOn_startPage_unq` ON `reading_sessions` (`bookId`,`readOn`,`startPage`);--> statement-breakpoint
CREATE TABLE `shelves` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`createdAt` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `shelves_slug_unique` ON `shelves` (`slug`);--> statement-breakpoint
CREATE TABLE `tags` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`color` text DEFAULT 'slate' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_slug_unique` ON `tags` (`slug`);