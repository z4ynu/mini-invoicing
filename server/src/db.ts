import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

export type Db = PGlite;

const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");

/** Creates a fresh in-memory Postgres database with the demo data loaded. */
export async function createDb(): Promise<Db> {
  const db = new PGlite();
  await db.exec(read("./schema.sql"));
  await db.exec(read("./seed.sql"));
  return db;
}
