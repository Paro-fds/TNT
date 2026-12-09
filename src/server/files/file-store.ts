/**
 * Cas d'usage des fichiers joints aux versions de livrables.
 *
 * Parcours : le navigateur demande une autorisation d'envoi (`authorizeDeliverableUpload`), envoie le fichier
 * directement à Vercel Blob, puis transmet les chemins obtenus avec la soumission. La soumission revérifie
 * chaque fichier dans le stockage (`verifyUploadedFiles`) et enregistre les fiches dans sa transaction.
 * Un fichier envoyé mais jamais soumis n'a pas de fiche : `npm run files:cleanup` le supprime.
 */
import { and, eq, inArray, sum } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { deliverable, deliverableAssignment, fileAttachment, submission } from "@/server/db/schema";
import { assertCanSubmit } from "@/server/domain/deliverable-rules";
import {
  allowedTypesText,
  assertFileSize,
  assertQuota,
  cleanDisplayName,
  contentTypeForName,
  deliverableFilePrefix,
  FileRuleError,
  fileExtension,
  isPathInDeliverable,
  MAX_FILE_BYTES,
  MAX_FILES_PER_SUBMISSION,
  STORAGE_QUOTA_BYTES,
  storageFileName,
} from "@/server/domain/file-rules";
import type { Actor } from "@/server/tasks/task-store";
import { assertStorageConfigured, statStoredFile } from "./blob-storage";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
type Executor = Database | Tx;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Espace occupé par les fichiers joints du projet, en octets. */
export async function storageUsedBytes(db: Executor, projectId: string): Promise<number> {
  const [row] = await db.select({ total: sum(fileAttachment.sizeBytes) }).from(fileAttachment).where(eq(fileAttachment.projectId, projectId));
  return Number(row?.total ?? 0);
}

export type UploadGrant = { pathname: string; contentType: string; maximumSizeInBytes: number };

/**
 * Autorise l'envoi d'un fichier pour la prochaine version d'un livrable :
 * mêmes droits que la soumission, type accepté, taille et plafond respectés.
 * Le serveur choisit le chemin, dans le dossier du livrable ; le stockage y ajoute un suffixe aléatoire.
 */
export async function authorizeDeliverableUpload(db: Database, actor: Actor, input: { deliverableId: unknown; name: unknown; size: unknown }): Promise<UploadGrant> {
  assertStorageConfigured();
  const deliverableId = String(input.deliverableId ?? "");
  if (!UUID.test(deliverableId)) throw new FileRuleError("Livrable inconnu.");
  const name = cleanDisplayName(String(input.name ?? ""));
  const contentType = contentTypeForName(name);
  if (!name || !contentType) throw new FileRuleError(`« ${name || "Ce fichier"} » : type non accepté (${allowedTypesText}).`);
  assertFileSize(Number(input.size));

  const [row] = await db.select({ status: deliverable.status }).from(deliverable).where(and(eq(deliverable.projectId, actor.projectId), eq(deliverable.id, deliverableId)));
  if (!row) throw new FileRuleError("Ce livrable n’existe plus.");
  const assignees = await db.select({ memberId: deliverableAssignment.memberId }).from(deliverableAssignment).where(eq(deliverableAssignment.deliverableId, deliverableId));
  assertCanSubmit(actor, { status: row.status, assigneeIds: assignees.map((a) => a.memberId) });

  const remaining = STORAGE_QUOTA_BYTES - (await storageUsedBytes(db, actor.projectId));
  if (remaining < Number(input.size)) assertQuota(STORAGE_QUOTA_BYTES - remaining, Number(input.size));
  return { pathname: deliverableFilePrefix(deliverableId) + storageFileName(name), contentType, maximumSizeInBytes: Math.min(MAX_FILE_BYTES, remaining) };
}

export type VerifiedFile = { pathname: string; name: string; contentType: string; sizeBytes: number };

/** Lit la liste envoyée par le formulaire (JSON `[{ pathname, name }]`). */
export function parseFileList(raw: unknown): { pathname: string; name: string }[] {
  const text = String(raw ?? "").trim();
  if (!text) return [];
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new FileRuleError("Liste de fichiers illisible.");
  }
  if (!Array.isArray(value)) throw new FileRuleError("Liste de fichiers illisible.");
  if (value.length > MAX_FILES_PER_SUBMISSION) throw new FileRuleError(`Au plus ${MAX_FILES_PER_SUBMISSION} fichiers par version.`);
  const files = value.map((item) => {
    const entry = (item ?? {}) as Record<string, unknown>;
    return { pathname: String(entry.pathname ?? ""), name: cleanDisplayName(String(entry.name ?? "")) };
  });
  if (new Set(files.map((f) => f.pathname)).size !== files.length) throw new FileRuleError("Un fichier figure deux fois.");
  return files;
}

/**
 * Vérifie dans le stockage chaque fichier annoncé : dossier du livrable, existence, taille et type réels.
 * Appelé hors transaction (appels réseau), avant l'enregistrement de la version.
 */
export async function verifyUploadedFiles(deliverableId: string, files: { pathname: string; name: string }[]): Promise<VerifiedFile[]> {
  if (!files.length) return [];
  assertStorageConfigured();
  return Promise.all(
    files.map(async ({ pathname, name }) => {
      if (!isPathInDeliverable(pathname, deliverableId)) throw new FileRuleError("Un fichier n’appartient pas à ce livrable.");
      const contentType = contentTypeForName(pathname);
      if (!contentType || !name || fileExtension(name) !== fileExtension(pathname)) throw new FileRuleError(`Type de fichier refusé : ${name || pathname}.`);
      const stored = await statStoredFile(pathname);
      if (!stored) throw new FileRuleError(`Le fichier « ${name} » n’a pas été reçu ; envoyez-le de nouveau.`);
      if (stored.contentType.split(";")[0].trim().toLowerCase() !== contentType) throw new FileRuleError(`Type de fichier refusé : ${name}.`);
      assertFileSize(stored.size);
      return { pathname, name, contentType, sizeBytes: stored.size };
    }),
  );
}

/** Enregistre les fiches des fichiers d'une version, dans la transaction de la soumission. */
export async function attachFilesToSubmission(tx: Tx, projectId: string, submissionId: string, files: VerifiedFile[]) {
  if (!files.length) return;
  const known = await tx.select({ pathname: fileAttachment.pathname }).from(fileAttachment).where(inArray(fileAttachment.pathname, files.map((f) => f.pathname)));
  if (known.length) throw new FileRuleError("Un de ces fichiers est déjà joint à une version.");
  assertQuota(await storageUsedBytes(tx, projectId), files.reduce((total, f) => total + f.sizeBytes, 0));
  await tx.insert(fileAttachment).values(files.map((f) => ({ projectId, submissionId, ...f })));
}

export type AttachmentSummary = { id: string; submissionId: string; name: string; contentType: string; sizeBytes: number };

export async function listAttachments(db: Executor, submissionIds: string[]): Promise<AttachmentSummary[]> {
  if (!submissionIds.length) return [];
  return db
    .select({ id: fileAttachment.id, submissionId: fileAttachment.submissionId, name: fileAttachment.name, contentType: fileAttachment.contentType, sizeBytes: fileAttachment.sizeBytes })
    .from(fileAttachment)
    .where(inArray(fileAttachment.submissionId, submissionIds))
    .orderBy(fileAttachment.createdAt, fileAttachment.name);
}

/** Fichier à télécharger, limité au projet de la personne connectée. */
export async function getAttachment(db: Executor, projectId: string, attachmentId: string) {
  if (!UUID.test(attachmentId)) return null;
  const [row] = await db
    .select({ id: fileAttachment.id, pathname: fileAttachment.pathname, name: fileAttachment.name, contentType: fileAttachment.contentType })
    .from(fileAttachment)
    .innerJoin(submission, eq(submission.id, fileAttachment.submissionId))
    .where(and(eq(fileAttachment.projectId, projectId), eq(fileAttachment.id, attachmentId)));
  return row ?? null;
}
