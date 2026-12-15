/**
 * Commentaires sur les tâches, livrables, rencontres (jalons) et documents, docs/02.
 * Tout participant du projet commente toute cible ; un commentaire publié n'est jamais modifié ni supprimé
 * (seule exception : la suppression d'un document emporte ses commentaires).
 * Chaque ajout est inscrit au journal (`activity_event`, type `comment.added`) sur le sujet commenté.
 */
import { and, asc, count, eq, inArray, isNotNull } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { activityEvent, comment, deliverable, milestone, projectDocument, projectMember, task, user } from "@/server/db/schema";
import type { Actor } from "@/server/tasks/task-store";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
type Executor = Database | Tx;

export type CommentTargetKind = "task" | "deliverable" | "milestone" | "document";
export type CommentTarget = { kind: CommentTargetKind; id: string };

export const commentKinds: readonly CommentTargetKind[] = ["task", "deliverable", "milestone", "document"];
export const COMMENT_MAX_LENGTH = 4000;

export class CommentInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CommentInputError";
  }
}

export type CommentView = { id: string; body: string; authorName: string; authorInitials: string; createdAt: Date };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function targetColumn(kind: CommentTargetKind) {
  if (kind === "task") return comment.taskId;
  if (kind === "deliverable") return comment.deliverableId;
  if (kind === "document") return comment.documentId;
  return comment.milestoneId;
}

export function normalizeCommentBody(value: unknown): string {
  const body = String(value ?? "").trim();
  if (!body) throw new CommentInputError("Le commentaire est vide.");
  if (body.length > COMMENT_MAX_LENGTH) throw new CommentInputError(`Le commentaire ne doit pas dépasser ${COMMENT_MAX_LENGTH.toLocaleString("fr-FR")} caractères.`);
  return body;
}

export async function listComments(db: Executor, projectId: string, target: CommentTarget): Promise<CommentView[]> {
  return db
    .select({ id: comment.id, body: comment.body, authorName: user.name, authorInitials: projectMember.initials, createdAt: comment.createdAt })
    .from(comment)
    .innerJoin(projectMember, eq(projectMember.id, comment.authorId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(and(eq(comment.projectId, projectId), eq(targetColumn(target.kind), target.id)))
    .orderBy(asc(comment.createdAt));
}

/** Nombre de commentaires par cible d'un type donné (pour les registres). */
export async function countCommentsBy(db: Executor, projectId: string, kind: CommentTargetKind): Promise<Map<string, number>> {
  const column = targetColumn(kind);
  const rows = await db
    .select({ targetId: column, total: count(comment.id) })
    .from(comment)
    .where(and(eq(comment.projectId, projectId), isNotNull(column)))
    .groupBy(column);
  return new Map(rows.filter((row) => row.targetId).map((row) => [row.targetId as string, row.total]));
}

/** Vérifie que la cible appartient au projet ; renvoie son libellé pour le journal. */
async function findTarget(tx: Executor, projectId: string, target: CommentTarget): Promise<{ label: string; milestoneNumber?: number } | null> {
  if (target.kind === "task") {
    const [row] = await tx.select({ label: task.title }).from(task).where(and(eq(task.projectId, projectId), eq(task.id, target.id)));
    return row ?? null;
  }
  if (target.kind === "deliverable") {
    const [row] = await tx.select({ label: deliverable.title }).from(deliverable).where(and(eq(deliverable.projectId, projectId), eq(deliverable.id, target.id)));
    return row ?? null;
  }
  if (target.kind === "document") {
    const [row] = await tx.select({ label: projectDocument.title }).from(projectDocument).where(and(eq(projectDocument.projectId, projectId), eq(projectDocument.id, target.id)));
    return row ?? null;
  }
  const [row] = await tx.select({ label: milestone.subject, milestoneNumber: milestone.number }).from(milestone).where(and(eq(milestone.projectId, projectId), eq(milestone.id, target.id)));
  return row ?? null;
}

/** Ajoute un commentaire ; renvoie de quoi rafraîchir la bonne page. */
export async function addComment(db: Database, actor: Actor, rawTarget: { kind: unknown; id: unknown }, rawBody: unknown): Promise<{ target: CommentTarget; milestoneNumber?: number }> {
  const kind = String(rawTarget.kind ?? "") as CommentTargetKind;
  const id = String(rawTarget.id ?? "");
  if (!commentKinds.includes(kind) || !UUID.test(id)) throw new CommentInputError("Cible du commentaire invalide.");
  const target = { kind, id };
  const body = normalizeCommentBody(rawBody);

  return db.transaction(async (tx) => {
    const found = await findTarget(tx, actor.projectId, target);
    if (!found) throw new CommentInputError("L’élément commenté n’existe plus.");
    await tx.insert(comment).values({
      projectId: actor.projectId,
      authorId: actor.memberId,
      body,
      taskId: kind === "task" ? id : null,
      deliverableId: kind === "deliverable" ? id : null,
      milestoneId: kind === "milestone" ? id : null,
      documentId: kind === "document" ? id : null,
    });
    await tx.insert(activityEvent).values({
      projectId: actor.projectId,
      actorId: actor.memberId,
      type: "comment.added",
      subjectType: kind,
      subjectId: id,
      details: { excerpt: body.length > 140 ? `${body.slice(0, 140)}…` : body },
    });
    return { target, milestoneNumber: found.milestoneNumber };
  });
}

// ------------------------------------------------------------------ rencontres (jalons)

export async function listMilestones(db: Executor, projectId: string) {
  return db.select({ id: milestone.id, number: milestone.number, weekNumber: milestone.weekNumber, subject: milestone.subject }).from(milestone).where(eq(milestone.projectId, projectId)).orderBy(asc(milestone.number));
}

export async function getMilestoneByNumber(db: Executor, projectId: string, number: number) {
  const [row] = await db
    .select({ id: milestone.id, number: milestone.number, weekNumber: milestone.weekNumber, subject: milestone.subject })
    .from(milestone)
    .where(and(eq(milestone.projectId, projectId), eq(milestone.number, number)));
  return row ?? null;
}

/** Livrables suivis dont l'échéance tombe la semaine de la rencontre. */
export async function listDeliverablesDueInWeek(db: Executor, projectId: string, weekNumbers: number[]) {
  if (!weekNumbers.length) return [];
  return db
    .select({ id: deliverable.id, title: deliverable.title, status: deliverable.status, dueWeek: deliverable.dueWeek })
    .from(deliverable)
    .where(and(eq(deliverable.projectId, projectId), inArray(deliverable.dueWeek, weekNumbers)))
    .orderBy(asc(deliverable.createdAt));
}
