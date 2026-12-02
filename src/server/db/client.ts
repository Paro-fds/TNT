/**
 * Connexion PostgreSQL (Neon) via le pilote WebSocket, qui permet les transactions
 * interactives nécessaires aux opérations multi-tables (voir docs/07).
 *
 * Ce module ne dépend pas de Next.js : il sert aussi aux scripts (initialisation).
 */
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "./schema";

neonConfig.webSocketConstructor = ws;

export function createDb(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL n’est pas définie. Copiez .env.example vers .env.local et renseignez l’URL Neon.");
  }
  const pool = new Pool({ connectionString });
  return { db: drizzle({ client: pool, schema }), pool };
}

export type Database = ReturnType<typeof createDb>["db"];
