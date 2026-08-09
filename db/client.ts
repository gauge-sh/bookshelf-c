import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

/**
 * The driver is synchronous, so there is nothing to pool and nothing to await.
 * A single connection is opened the first time a query needs one and kept for
 * the life of the process.
 */
export function createConnection(file: string) {
  const sqlite = new Database(file);
  sqlite.pragma("foreign_keys = ON");
  return drizzle({ client: sqlite, schema });
}

export type Connection = ReturnType<typeof createConnection>;

let connection: Connection | null = null;

export function databaseFile() {
  return process.env.DATABASE_FILE ?? "local.db";
}

export function getDb(): Connection {
  connection ??= createConnection(databaseFile());
  return connection;
}

/**
 * Swap the process-wide connection. Only the seed script and the test helpers
 * in `db/testing.ts` have any business calling this.
 */
export function setConnection(next: Connection | null) {
  if (connection && connection !== next) connection.$client.close();
  connection = next;
}
