/**
 * Supprime du stockage les fichiers envoyés puis abandonnés : sans fiche en base (ni version de livrable
 * ni document ne les contient) et envoyés depuis plus de 24 heures. Les fichiers rattachés ne sont jamais touchés.
 * À lancer par une personne qui a accès aux variables de `.env.local` (DATABASE_URL, BLOB_READ_WRITE_TOKEN).
 *
 * Usage :
 *   npm run files:cleanup            (liste seulement)
 *   npm run files:cleanup -- --apply (supprime)
 */
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { inArray } from "drizzle-orm";
import { createDb } from "@/server/db/client";
import { fileAttachment, projectDocument } from "@/server/db/schema";
import { formatBytes, storageRootPrefixes } from "@/server/domain/file-rules";
import { deleteStoredFiles, listStoredFiles } from "./blob-storage";

const MIN_AGE_MS = 24 * 60 * 60 * 1000;

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { values } = parseArgs({ options: { apply: { type: "boolean", default: false } } });

  const stored = (await Promise.all(storageRootPrefixes.map((prefix) => listStoredFiles(prefix)))).flat();
  const { db, pool } = createDb();
  try {
    const known = new Set<string>();
    for (let i = 0; i < stored.length; i += 500) {
      const chunk = stored.slice(i, i + 500).map((file) => file.pathname);
      if (!chunk.length) continue;
      const [attachments, documents] = await Promise.all([
        db.select({ pathname: fileAttachment.pathname }).from(fileAttachment).where(inArray(fileAttachment.pathname, chunk)),
        db.select({ pathname: projectDocument.pathname }).from(projectDocument).where(inArray(projectDocument.pathname, chunk)),
      ]);
      [...attachments, ...documents].forEach((row) => known.add(row.pathname));
    }
    const cutoff = Date.now() - MIN_AGE_MS;
    const orphans = stored.filter((file) => !known.has(file.pathname) && file.uploadedAt.getTime() < cutoff);
    const total = stored.reduce((sum, file) => sum + file.size, 0);

    console.log(`\nStockage : ${stored.length} fichier(s), ${formatBytes(total)}.`);
    if (!orphans.length) {
      console.log("Aucun fichier abandonné depuis plus de 24 heures.\n");
      return;
    }
    console.log(`Fichiers abandonnés (${orphans.length}, ${formatBytes(orphans.reduce((sum, file) => sum + file.size, 0))}) :`);
    orphans.forEach((file) => console.log(`  ${file.pathname}  ${formatBytes(file.size)}`));
    if (!values.apply) {
      console.log("\nRien n’a été supprimé. Relancez avec --apply pour les supprimer.\n");
      return;
    }
    for (let i = 0; i < orphans.length; i += 100) await deleteStoredFiles(orphans.slice(i, i + 100).map((file) => file.pathname));
    console.log("\nFichiers supprimés.\n");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
