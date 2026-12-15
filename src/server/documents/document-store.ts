/**
 * Cas d'usage de l'espace Documents (tranche 2 du dépôt de fichiers).
 * Chaque mutation applique `document-rules.ts`, s'exécute dans une transaction (verrou `FOR UPDATE` sur le
 * document) et inscrit son événement au journal (`activity_event`, sujet `document`).
 * La suppression efface la fiche, ses liens et ses commentaires, puis le fichier du stockage.
 */
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { activityEvent, documentRequirement, projectDocument, projectMember, requirement, user } from "@/server/db/schema";
import {
  assertCanManageDocument,
  canUploadDocument,
  type DocumentCategory,
  documentCategories,
  documentCategoryLabels,
  DocumentRuleError,
} from "@/server/domain/document-rules";
import { assertQuota, documentFilePrefix } from "@/server/domain/file-rules";
import { deleteStoredFiles } from "@/server/files/blob-storage";
import { parseFileList, storageUsedBytes, verifyUploadedFiles } from "@/server/files/file-store";
import type { Actor } from "@/server/tasks/task-store";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
type Executor = Database | Tx;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class DocumentInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocumentInputError";
  }
}

// ------------------------------------------------------------------ lecture

export type DocumentSummary = {
  id: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  author: { id: string; name: string; initials: string };
  requirementRefs: string[];
  createdAt: Date;
};

export async function listDocuments(db: Executor, projectId: string): Promise<DocumentSummary[]> {
  const rows = await db
    .select({
      id: projectDocument.id,
      title: projectDocument.title,
      category: projectDocument.category,
      fileName: projectDocument.fileName,
      contentType: projectDocument.contentType,
      sizeBytes: projectDocument.sizeBytes,
      createdAt: projectDocument.createdAt,
      authorId: projectMember.id,
      authorName: user.name,
      authorInitials: projectMember.initials,
    })
    .from(projectDocument)
    .innerJoin(projectMember, eq(projectMember.id, projectDocument.authorId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(eq(projectDocument.projectId, projectId))
    .orderBy(desc(projectDocument.createdAt));
  const ids = rows.map((row) => row.id);
  const links = ids.length
    ? await db
        .select({ documentId: documentRequirement.documentId, ref: requirement.ref })
        .from(documentRequirement)
        .innerJoin(requirement, eq(requirement.id, documentRequirement.requirementId))
        .where(inArray(documentRequirement.documentId, ids))
        .orderBy(asc(requirement.sortOrder))
    : [];
  return rows.map(({ authorId, authorName, authorInitials, ...row }) => ({
    ...row,
    author: { id: authorId, name: authorName, initials: authorInitials },
    requirementRefs: links.filter((link) => link.documentId === row.id).map((link) => link.ref),
  }));
}

export type DocumentEvent = { id: string; type: string; actorName: string; details: Record<string, unknown> | null; createdAt: Date };

export type DocumentDetail = Omit<DocumentSummary, "requirementRefs"> & {
  description: string | null;
  requirements: { id: string; ref: string; title: string }[];
  events: DocumentEvent[];
};

export async function getDocumentDetail(db: Executor, projectId: string, documentId: string): Promise<DocumentDetail | null> {
  if (!UUID.test(documentId)) return null;
  const [row] = await db
    .select({
      id: projectDocument.id,
      title: projectDocument.title,
      description: projectDocument.description,
      category: projectDocument.category,
      fileName: projectDocument.fileName,
      contentType: projectDocument.contentType,
      sizeBytes: projectDocument.sizeBytes,
      createdAt: projectDocument.createdAt,
      authorId: projectMember.id,
      authorName: user.name,
      authorInitials: projectMember.initials,
    })
    .from(projectDocument)
    .innerJoin(projectMember, eq(projectMember.id, projectDocument.authorId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(and(eq(projectDocument.projectId, projectId), eq(projectDocument.id, documentId)));
  if (!row) return null;

  const [requirements, events] = await Promise.all([
    db
      .select({ id: requirement.id, ref: requirement.ref, title: requirement.title })
      .from(documentRequirement)
      .innerJoin(requirement, eq(requirement.id, documentRequirement.requirementId))
      .where(eq(documentRequirement.documentId, documentId))
      .orderBy(asc(requirement.sortOrder)),
    db
      .select({ id: activityEvent.id, type: activityEvent.type, actorName: user.name, details: activityEvent.details, createdAt: activityEvent.createdAt })
      .from(activityEvent)
      .innerJoin(projectMember, eq(projectMember.id, activityEvent.actorId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(and(eq(activityEvent.projectId, projectId), eq(activityEvent.subjectType, "document"), eq(activityEvent.subjectId, documentId)))
      .orderBy(asc(activityEvent.createdAt)),
  ]);
  const { authorId, authorName, authorInitials, ...rest } = row;
  return { ...rest, author: { id: authorId, name: authorName, initials: authorInitials }, requirements, events };
}

/** Fichier à télécharger, limité au projet de la personne connectée. */
export async function getDocumentFile(db: Executor, projectId: string, documentId: string) {
  if (!UUID.test(documentId)) return null;
  const [row] = await db
    .select({ pathname: projectDocument.pathname })
    .from(projectDocument)
    .where(and(eq(projectDocument.projectId, projectId), eq(projectDocument.id, documentId)));
  return row ?? null;
}

// ------------------------------------------------------------------ saisie

export type DocumentInput = { title: string; description: string | null; category: DocumentCategory; requirementIds: string[] };
export type RawDocumentInput = Record<keyof DocumentInput, unknown>;

function cleanText(value: unknown, label: string, maxLength: number, required: boolean): string | null {
  const text = String(value ?? "").trim();
  if (!text) {
    if (required) throw new DocumentInputError(`${label} est obligatoire.`);
    return null;
  }
  if (text.length > maxLength) throw new DocumentInputError(`${label} ne doit pas dépasser ${maxLength.toLocaleString("fr-FR")} caractères.`);
  return text;
}

export function normalizeDocumentInput(raw: RawDocumentInput): DocumentInput {
  const title = cleanText(raw.title, "Le titre", 200, true)!.replace(/\s+/g, " ");
  const description = cleanText(raw.description, "La description", 4000, false);
  const category = String(raw.category ?? "") as DocumentCategory;
  if (!documentCategories.includes(category)) throw new DocumentInputError("Choisissez une catégorie.");
  const requirementIds = [...new Set((Array.isArray(raw.requirementIds) ? raw.requirementIds : []).map(String).filter(Boolean))];
  if (requirementIds.some((id) => !UUID.test(id))) throw new DocumentInputError("Exigence invalide.");
  return { title, description, category, requirementIds };
}

async function checkRequirements(tx: Executor, projectId: string, ids: string[]) {
  if (!ids.length) return [];
  const rows = await tx
    .select({ id: requirement.id, ref: requirement.ref })
    .from(requirement)
    .where(and(eq(requirement.projectId, projectId), inArray(requirement.id, ids)))
    .orderBy(asc(requirement.sortOrder));
  if (rows.length !== ids.length) throw new DocumentInputError("Une exigence choisie n’existe pas.");
  return rows;
}

async function logEvent(tx: Executor, actor: Actor, type: string, documentId: string, details: Record<string, unknown>) {
  await tx.insert(activityEvent).values({ projectId: actor.projectId, actorId: actor.memberId, type, subjectType: "document", subjectId: documentId, details });
}

async function lockDocument(tx: Tx, projectId: string, documentId: string) {
  if (!UUID.test(documentId)) throw new DocumentInputError("Ce document n’existe plus.");
  const [row] = await tx.select().from(projectDocument).where(and(eq(projectDocument.projectId, projectId), eq(projectDocument.id, documentId))).for("update");
  if (!row) throw new DocumentInputError("Ce document n’existe plus.");
  return row;
}

// ------------------------------------------------------------------ mutations

/** Dépose un document : le fichier, déjà envoyé au stockage, est revérifié avant l'enregistrement. */
export async function createDocument(db: Database, actor: Actor, raw: RawDocumentInput & { files: unknown }): Promise<string> {
  if (!canUploadDocument(actor.role)) throw new DocumentRuleError("Vous ne pouvez pas déposer de document.");
  const input = normalizeDocumentInput(raw);
  const files = parseFileList(raw.files, 1);
  if (!files.length) throw new DocumentInputError("Joignez le fichier du document.");
  const [file] = await verifyUploadedFiles(documentFilePrefix(actor.projectId), files);

  return db.transaction(async (tx) => {
    const requirements = await checkRequirements(tx, actor.projectId, input.requirementIds);
    const [known] = await tx.select({ id: projectDocument.id }).from(projectDocument).where(eq(projectDocument.pathname, file.pathname));
    if (known) throw new DocumentInputError("Ce fichier est déjà déposé.");
    assertQuota(await storageUsedBytes(tx, actor.projectId), file.sizeBytes);
    const [created] = await tx
      .insert(projectDocument)
      .values({
        projectId: actor.projectId,
        authorId: actor.memberId,
        title: input.title,
        description: input.description,
        category: input.category,
        pathname: file.pathname,
        fileName: file.name,
        contentType: file.contentType,
        sizeBytes: file.sizeBytes,
      })
      .returning({ id: projectDocument.id });
    if (input.requirementIds.length) await tx.insert(documentRequirement).values(input.requirementIds.map((requirementId) => ({ documentId: created.id, requirementId })));
    await logEvent(tx, actor, "document.created", created.id, {
      title: input.title,
      fileName: file.name,
      category: documentCategoryLabels[input.category],
      requirements: requirements.map((r) => r.ref),
    });
    return created.id;
  });
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((value) => b.includes(value));

/** Corrige les informations d'un document (auteur ou responsable). Le fichier ne change pas. */
export async function updateDocument(db: Database, actor: Actor, documentId: string, raw: RawDocumentInput): Promise<void> {
  const input = normalizeDocumentInput(raw);
  await db.transaction(async (tx) => {
    const row = await lockDocument(tx, actor.projectId, documentId);
    assertCanManageDocument(actor, row);
    const requirements = await checkRequirements(tx, actor.projectId, input.requirementIds);
    const old = await tx
      .select({ id: requirement.id, ref: requirement.ref })
      .from(documentRequirement)
      .innerJoin(requirement, eq(requirement.id, documentRequirement.requirementId))
      .where(eq(documentRequirement.documentId, documentId))
      .orderBy(asc(requirement.sortOrder));

    const changes: { field: string; from: string; to: string }[] = [];
    const listText = (values: string[]) => (values.length ? values.join(", ") : "aucune");
    if (row.title !== input.title) changes.push({ field: "Titre", from: row.title, to: input.title });
    if ((row.description ?? null) !== input.description) changes.push({ field: "Description", from: row.description ? "modifiée" : "—", to: input.description ? "modifiée" : "—" });
    if (row.category !== input.category) changes.push({ field: "Catégorie", from: documentCategoryLabels[row.category], to: documentCategoryLabels[input.category] });
    const requirementsChanged = !sameSet(old.map((r) => r.id), input.requirementIds);
    if (requirementsChanged) changes.push({ field: "Exigences", from: listText(old.map((r) => r.ref)), to: listText(requirements.map((r) => r.ref)) });
    if (!changes.length) return;

    await tx.update(projectDocument).set({ title: input.title, description: input.description, category: input.category }).where(eq(projectDocument.id, documentId));
    if (requirementsChanged) {
      await tx.delete(documentRequirement).where(eq(documentRequirement.documentId, documentId));
      if (input.requirementIds.length) await tx.insert(documentRequirement).values(input.requirementIds.map((requirementId) => ({ documentId, requirementId })));
    }
    await logEvent(tx, actor, "document.updated", documentId, { changes });
  });
}

/**
 * Supprime un document (auteur ou responsable) : fiche, liens et commentaires dans la transaction,
 * puis le fichier du stockage. Si l'effacement du fichier échoue, `npm run files:cleanup` le rattrapera.
 */
export async function deleteDocument(db: Database, actor: Actor, documentId: string): Promise<void> {
  const pathname = await db.transaction(async (tx) => {
    const row = await lockDocument(tx, actor.projectId, documentId);
    assertCanManageDocument(actor, row);
    await tx.delete(projectDocument).where(eq(projectDocument.id, documentId));
    await logEvent(tx, actor, "document.deleted", documentId, { title: row.title, fileName: row.fileName });
    return row.pathname;
  });
  try {
    await deleteStoredFiles([pathname]);
  } catch (error) {
    console.error("Fichier de document non effacé du stockage", pathname, error);
  }
}

/** Derniers documents supprimés, pour garder la trace visible dans l'espace Documents. */
export async function listDeletedDocuments(db: Executor, projectId: string, limit = 20) {
  return db
    .select({ id: activityEvent.id, actorName: user.name, details: activityEvent.details, createdAt: activityEvent.createdAt })
    .from(activityEvent)
    .innerJoin(projectMember, eq(projectMember.id, activityEvent.actorId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(and(eq(activityEvent.projectId, projectId), eq(activityEvent.type, "document.deleted")))
    .orderBy(desc(activityEvent.createdAt))
    .limit(limit);
}
