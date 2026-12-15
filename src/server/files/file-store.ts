/**
 * Cas d'usage communs aux fichiers du projet : fichiers joints aux versions de livrables et documents.
 *
 * Parcours : le navigateur demande une autorisation d'envoi (`authorizeUpload`), envoie le fichier
 * directement à Vercel Blob, puis transmet le chemin obtenu avec le formulaire (soumission d'une version
 * ou dépôt d'un document). Le serveur revérifie chaque fichier dans le stockage (`verifyUploadedFiles`)
 * et enregistre sa fiche dans la transaction de l'opération.
 * Un fichier envoyé mais jamais rattaché n'a pas de fiche : `npm run files:cleanup` le supprime.
 */
import { and, eq, inArray, sum } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { deliverable, deliverableAssignment, fileAttachment, projectDocument, submission } from "@/server/db/schema";
import { assertCanSubmit } from "@/server/domain/deliverable-rules";
import { canUploadDocument, DocumentRuleError } from "@/server/domain/document-rules";
import {
  allowedTypesText,
  assertFileSize,
  assertQuota,
  cleanDisplayName,
  contentTypeForName,
  deliverableFilePrefix,
  documentFilePrefix,
  FileRuleError,
  fileExtension,
  isPathInFolder,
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

/** Espace occupé par tous les fichiers du projet (versions de livrables et documents), en octets. */
export async function storageUsedBytes(db: Executor, projectId: string): Promise<number> {
  const [[attachments], [documents]] = await Promise.all([
    db.select({ total: sum(fileAttachment.sizeBytes) }).from(fileAttachment).where(eq(fileAttachment.projectId, projectId)),
    db.select({ total: sum(projectDocument.sizeBytes) }).from(projectDocument).where(eq(projectDocument.projectId, projectId)),
  ]);
  return Number(attachments?.total ?? 0) + Number(documents?.total ?? 0);
}

export type UploadGrant = { pathname: string; contentType: string; maximumSizeInBytes: number };

/** Vérifie les droits d'envoi vers la destination et renvoie le dossier de stockage. */
async function uploadFolder(db: Database, actor: Actor, target: unknown, rawDeliverableId: unknown): Promise<string> {
  if (target === "document") {
    if (!canUploadDocument(actor.role)) throw new DocumentRuleError("Vous ne pouvez pas déposer de document.");
    return documentFilePrefix(actor.projectId);
  }
  const deliverableId = String(rawDeliverableId ?? "");
  if (!UUID.test(deliverableId)) throw new FileRuleError("Livrable inconnu.");
  const [row] = await db.select({ status: deliverable.status }).from(deliverable).where(and(eq(deliverable.projectId, actor.projectId), eq(deliverable.id, deliverableId)));
  if (!row) throw new FileRuleError("Ce livrable n’existe plus.");
  const assignees = await db.select({ memberId: deliverableAssignment.memberId }).from(deliverableAssignment).where(eq(deliverableAssignment.deliverableId, deliverableId));
  assertCanSubmit(actor, { status: row.status, assigneeIds: assignees.map((a) => a.memberId) });
  return deliverableFilePrefix(deliverableId);
}

/**
 * Autorise l'envoi d'un fichier, pour la prochaine version d'un livrable (mêmes droits que la soumission)
 * ou pour l'espace Documents (tout participant) : type accepté, taille et plafond respectés.
 * Le serveur choisit le chemin dans le dossier de la destination ; le stockage y ajoute un suffixe aléatoire.
 */
export async function authorizeUpload(db: Database, actor: Actor, input: { target: unknown; deliverableId?: unknown; name: unknown; size: unknown }): Promise<UploadGrant> {
  assertStorageConfigured();
  const name = cleanDisplayName(String(input.name ?? ""));
  const contentType = contentTypeForName(name);
  if (!name || !contentType) throw new FileRuleError(`« ${name || "Ce fichier"} » : type non accepté (${allowedTypesText}).`);
  assertFileSize(Number(input.size));
  const folder = await uploadFolder(db, actor, input.target, input.deliverableId);

  const remaining = STORAGE_QUOTA_BYTES - (await storageUsedBytes(db, actor.projectId));
  if (remaining < Number(input.size)) assertQuota(STORAGE_QUOTA_BYTES - remaining, Number(input.size));
  return { pathname: folder + storageFileName(name), contentType, maximumSizeInBytes: Math.min(MAX_FILE_BYTES, remaining) };
}

export type VerifiedFile = { pathname: string; name: string; contentType: string; sizeBytes: number };

/** Lit la liste envoyée par le formulaire (JSON `[{ pathname, name }]`). */
export function parseFileList(raw: unknown, maxFiles = MAX_FILES_PER_SUBMISSION): { pathname: string; name: string }[] {
  const text = String(raw ?? "").trim();
  if (!text) return [];
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new FileRuleError("Liste de fichiers illisible.");
  }
  if (!Array.isArray(value)) throw new FileRuleError("Liste de fichiers illisible.");
  if (value.length > maxFiles) throw new FileRuleError(maxFiles === 1 ? "Un seul fichier par document." : `Au plus ${maxFiles} fichiers par version.`);
  const files = value.map((item) => {
    const entry = (item ?? {}) as Record<string, unknown>;
    return { pathname: String(entry.pathname ?? ""), name: cleanDisplayName(String(entry.name ?? "")) };
  });
  if (new Set(files.map((f) => f.pathname)).size !== files.length) throw new FileRuleError("Un fichier figure deux fois.");
  return files;
}

/**
 * Vérifie dans le stockage chaque fichier annoncé : dossier attendu, existence, taille et type réels.
 * Appelé hors transaction (appels réseau), avant l'enregistrement.
 */
export async function verifyUploadedFiles(folder: string, files: { pathname: string; name: string }[]): Promise<VerifiedFile[]> {
  if (!files.length) return [];
  assertStorageConfigured();
  return Promise.all(
    files.map(async ({ pathname, name }) => {
      if (!isPathInFolder(pathname, folder)) throw new FileRuleError("Un fichier n’a pas été envoyé pour cet emplacement.");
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
