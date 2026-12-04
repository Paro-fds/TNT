import "server-only";
import { createDb, type Database } from "./client";

const globalForDb = globalThis as unknown as { tntDb?: Database };

/** Instance partagée de la base pour l'application (créée au premier usage). */
export function getDb(): Database {
  globalForDb.tntDb ??= createDb().db;
  return globalForDb.tntDb;
}
