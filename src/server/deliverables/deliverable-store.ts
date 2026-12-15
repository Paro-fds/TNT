/**
 * Cas d'usage des livrables : lecture, gestion par le responsable, soumissions, revues de l'encadreur
 * et calcul de la satisfaction des exigences.
 * Chaque mutation applique `deliverable-rules.ts`, s'exécute dans une transaction (verrou `FOR UPDATE`
 * sur le livrable) et inscrit son événement au journal (`activity_event`).
 * Soumissions et revues ne sont jamais modifiées ni supprimées.
 */
import { and, asc, count, desc, eq, inArray, isNull, max } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import {
  activityEvent,
  deliverable,
  deliverableAssignment,
  deliverableRequirement,
  projectMember,
  requirement,
  review,
  submission,
  user,
  week,
} from "@/server/db/schema";
import {
  assertCanReopen,
  assertCanReview,
  assertCanSubmit,
  canManageDeliverables,
  canOwnDeliverable,
  type DeliverableStatus,
  deliverableStatusLabels,
  type RequirementNodeState,
  requirementNodeState,
  type ReviewDecision,
  reviewDecisions,
  statusAfterDecision,
} from "@/server/domain/deliverable-rules";
import { deliverableFilePrefix } from "@/server/domain/file-rules";
import { AccessDeniedError } from "@/server/domain/permissions";
import { type AttachmentSummary, attachFilesToSubmission, listAttachments, parseFileList, verifyUploadedFiles } from "@/server/files/file-store";
import { listProjectMembers } from "@/server/tasks/task-store";
import type { Actor } from "@/server/tasks/task-store";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
type Executor = Database | Tx;

export class DeliverableInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeliverableInputError";
  }
}

type Person = { id: string; name: string; initials: string };

// ------------------------------------------------------------------ lecture

export type DeliverableSummary = {
  id: string;
  title: string;
  dueWeek: number | null;
  status: DeliverableStatus;
  assignees: Person[];
  requirementRefs: string[];
  versionCount: number;
  lastSubmittedAt: Date | null;
};

export async function listDeliverables(db: Executor, projectId: string): Promise<DeliverableSummary[]> {
  const rows = await db
    .select({ id: deliverable.id, title: deliverable.title, dueWeek: deliverable.dueWeek, status: deliverable.status })
    .from(deliverable)
    .where(eq(deliverable.projectId, projectId))
    .orderBy(asc(deliverable.dueWeek), asc(deliverable.createdAt));
  const ids = rows.map((row) => row.id);
  if (!ids.length) return [];

  const [assignees, requirements, versions] = await Promise.all([
    db
      .select({ deliverableId: deliverableAssignment.deliverableId, id: projectMember.id, name: user.name, initials: projectMember.initials })
      .from(deliverableAssignment)
      .innerJoin(projectMember, eq(projectMember.id, deliverableAssignment.memberId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(inArray(deliverableAssignment.deliverableId, ids))
      .orderBy(asc(projectMember.planRef), asc(user.name)),
    db
      .select({ deliverableId: deliverableRequirement.deliverableId, ref: requirement.ref })
      .from(deliverableRequirement)
      .innerJoin(requirement, eq(requirement.id, deliverableRequirement.requirementId))
      .where(inArray(deliverableRequirement.deliverableId, ids))
      .orderBy(asc(requirement.sortOrder)),
    db
      .select({ deliverableId: submission.deliverableId, version: max(submission.version), lastAt: max(submission.createdAt) })
      .from(submission)
      .where(inArray(submission.deliverableId, ids))
      .groupBy(submission.deliverableId),
  ]);

  return rows.map((row) => {
    const v = versions.find((item) => item.deliverableId === row.id);
    return {
      ...row,
      assignees: assignees.filter((a) => a.deliverableId === row.id).map(({ id, name, initials }) => ({ id, name, initials })),
      requirementRefs: requirements.filter((r) => r.deliverableId === row.id).map((r) => r.ref),
      versionCount: v?.version ?? 0,
      lastSubmittedAt: v?.lastAt ?? null,
    };
  });
}

export type SubmissionWithReview = {
  deliverableId: string;
  id: string;
  version: number;
  title: string;
  comment: string;
  externalUrl: string | null;
  authorName: string;
  createdAt: Date;
  files: AttachmentSummary[];
  review: { decision: ReviewDecision; comment: string; reviewerName: string; createdAt: Date } | null;
};

export type DeliverableEvent = { id: string; type: string; actorName: string; details: Record<string, unknown> | null; createdAt: Date };

export type DeliverableDetail = Omit<DeliverableSummary, "requirementRefs" | "versionCount" | "lastSubmittedAt"> & {
  description: string | null;
  createdAt: Date;
  requirements: { id: string; ref: string; title: string }[];
  submissions: SubmissionWithReview[];
  events: DeliverableEvent[];
};

async function listSubmissions(db: Executor, deliverableIds: string[]): Promise<SubmissionWithReview[]> {
  if (!deliverableIds.length) return [];
  const rows = await db
    .select({
      deliverableId: submission.deliverableId,
      id: submission.id,
      version: submission.version,
      title: submission.title,
      comment: submission.comment,
      externalUrl: submission.externalUrl,
      authorName: user.name,
      createdAt: submission.createdAt,
    })
    .from(submission)
    .innerJoin(projectMember, eq(projectMember.id, submission.authorId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(inArray(submission.deliverableId, deliverableIds))
    .orderBy(desc(submission.version));
  const submissionIds = rows.map((row) => row.id);
  const [reviews, files] = await Promise.all([
    rows.length
    ? db
        .select({ submissionId: review.submissionId, decision: review.decision, comment: review.comment, reviewerName: user.name, createdAt: review.createdAt })
        .from(review)
        .innerJoin(projectMember, eq(projectMember.id, review.reviewerId))
        .innerJoin(user, eq(user.id, projectMember.userId))
        .where(inArray(review.submissionId, submissionIds))
    : [],
    listAttachments(db, submissionIds),
  ]);
  return rows.map((row) => {
    const found = reviews.find((r) => r.submissionId === row.id);
    return { ...row, files: files.filter((f) => f.submissionId === row.id), review: found ? { decision: found.decision, comment: found.comment, reviewerName: found.reviewerName, createdAt: found.createdAt } : null };
  });
}

export async function getDeliverableDetail(db: Executor, projectId: string, deliverableId: string): Promise<DeliverableDetail | null> {
  const [row] = await db
    .select({ id: deliverable.id, title: deliverable.title, description: deliverable.description, dueWeek: deliverable.dueWeek, status: deliverable.status, createdAt: deliverable.createdAt })
    .from(deliverable)
    .where(and(eq(deliverable.projectId, projectId), eq(deliverable.id, deliverableId)));
  if (!row) return null;

  const [assignees, requirements, submissions, events] = await Promise.all([
    db
      .select({ id: projectMember.id, name: user.name, initials: projectMember.initials })
      .from(deliverableAssignment)
      .innerJoin(projectMember, eq(projectMember.id, deliverableAssignment.memberId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(eq(deliverableAssignment.deliverableId, deliverableId))
      .orderBy(asc(projectMember.planRef), asc(user.name)),
    db
      .select({ id: requirement.id, ref: requirement.ref, title: requirement.title })
      .from(deliverableRequirement)
      .innerJoin(requirement, eq(requirement.id, deliverableRequirement.requirementId))
      .where(eq(deliverableRequirement.deliverableId, deliverableId))
      .orderBy(asc(requirement.sortOrder)),
    listSubmissions(db, [deliverableId]),
    db
      .select({ id: activityEvent.id, type: activityEvent.type, actorName: user.name, details: activityEvent.details, createdAt: activityEvent.createdAt })
      .from(activityEvent)
      .innerJoin(projectMember, eq(projectMember.id, activityEvent.actorId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(and(eq(activityEvent.projectId, projectId), eq(activityEvent.subjectType, "deliverable"), eq(activityEvent.subjectId, deliverableId)))
      .orderBy(asc(activityEvent.createdAt)),
  ]);

  return { ...row, assignees, requirements, submissions, events };
}

/** Livrables soumis en attente de décision, avec leur dernière version. */
export async function listReviewQueue(db: Executor, projectId: string) {
  const rows = await db
    .select({ id: deliverable.id, title: deliverable.title, dueWeek: deliverable.dueWeek })
    .from(deliverable)
    .where(and(eq(deliverable.projectId, projectId), eq(deliverable.status, "soumis")))
    .orderBy(asc(deliverable.dueWeek));
  const submissions = await listSubmissions(db, rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, latest: submissions.find((s) => s.deliverableId === row.id && !s.review) ?? null }));
}

/** Revues rendues, de la plus récente à la plus ancienne. */
export async function listReviewHistory(db: Executor, projectId: string, limit = 50) {
  return db
    .select({
      deliverableId: deliverable.id,
      deliverableTitle: deliverable.title,
      version: submission.version,
      decision: review.decision,
      comment: review.comment,
      reviewerName: user.name,
      createdAt: review.createdAt,
    })
    .from(review)
    .innerJoin(submission, eq(submission.id, review.submissionId))
    .innerJoin(deliverable, eq(deliverable.id, submission.deliverableId))
    .innerJoin(projectMember, eq(projectMember.id, review.reviewerId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(eq(deliverable.projectId, projectId))
    .orderBy(desc(review.createdAt))
    .limit(limit);
}

export type RequirementProgress = {
  ref: string;
  satisfied: boolean;
  state: RequirementNodeState;
  deliverables: { id: string; title: string; status: DeliverableStatus; versionCount: number }[];
};

/** Satisfaction de chaque exigence, calculée à partir des livrables liés (jamais stockée). */
export async function listRequirementProgress(db: Executor, projectId: string): Promise<RequirementProgress[]> {
  const [requirements, links, versions] = await Promise.all([
    db.select({ id: requirement.id, ref: requirement.ref }).from(requirement).where(eq(requirement.projectId, projectId)).orderBy(asc(requirement.sortOrder)),
    db
      .select({ requirementId: deliverableRequirement.requirementId, id: deliverable.id, title: deliverable.title, status: deliverable.status })
      .from(deliverableRequirement)
      .innerJoin(deliverable, eq(deliverable.id, deliverableRequirement.deliverableId))
      .where(eq(deliverable.projectId, projectId))
      .orderBy(asc(deliverable.dueWeek)),
    db
      .select({ deliverableId: submission.deliverableId, versionCount: count(submission.id) })
      .from(submission)
      .innerJoin(deliverable, eq(deliverable.id, submission.deliverableId))
      .where(eq(deliverable.projectId, projectId))
      .groupBy(submission.deliverableId),
  ]);
  return requirements.map((item) => {
    const linked = links
      .filter((link) => link.requirementId === item.id)
      .map(({ id, title, status }) => ({ id, title, status, versionCount: versions.find((v) => v.deliverableId === id)?.versionCount ?? 0 }));
    const state = requirementNodeState(linked);
    return { ref: item.ref, satisfied: state === "done", state, deliverables: linked };
  });
}

/** Livrable hebdomadaire du plan, pour préremplir une création. */
export async function getPlannedWeekDeliverable(db: Executor, projectId: string, weekNumber: number) {
  const [row] = await db.select({ number: week.number, title: week.title, plannedDeliverable: week.plannedDeliverable }).from(week).where(and(eq(week.projectId, projectId), eq(week.number, weekNumber)));
  return row?.plannedDeliverable ? row : null;
}

// ------------------------------------------------------------------ saisie

export type DeliverableInput = {
  title: string;
  description: string | null;
  dueWeek: number | null;
  assigneeIds: string[];
  requirementIds: string[];
};
export type RawDeliverableInput = Record<keyof DeliverableInput, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function idList(value: unknown, label: string): string[] {
  const ids = [...new Set((Array.isArray(value) ? value : []).map(String).filter(Boolean))];
  if (ids.some((id) => !UUID.test(id))) throw new DeliverableInputError(`${label} invalide.`);
  return ids;
}

function cleanText(value: unknown, label: string, maxLength: number, required: boolean): string | null {
  const text = String(value ?? "").trim();
  if (!text) {
    if (required) throw new DeliverableInputError(`${label} est obligatoire.`);
    return null;
  }
  if (text.length > maxLength) throw new DeliverableInputError(`${label} ne doit pas dépasser ${maxLength.toLocaleString("fr-FR")} caractères.`);
  return text;
}

export function normalizeDeliverableInput(raw: RawDeliverableInput): DeliverableInput {
  const title = cleanText(raw.title, "Le titre", 200, true)!.replace(/\s+/g, " ");
  const description = cleanText(raw.description, "La description", 4000, false);
  const dueText = String(raw.dueWeek ?? "").trim();
  let dueWeek: number | null = null;
  if (dueText) {
    dueWeek = Number(dueText);
    if (!Number.isInteger(dueWeek) || dueWeek < 1 || dueWeek > 24) throw new DeliverableInputError("L’échéance doit être comprise entre S1 et S24.");
  }
  return { title, description, dueWeek, assigneeIds: idList(raw.assigneeIds, "Responsable du livrable"), requirementIds: idList(raw.requirementIds, "Exigence") };
}

function normalizeUrl(value: unknown): string | null {
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (text.length > 500) throw new DeliverableInputError("Le lien ne doit pas dépasser 500 caractères.");
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw new DeliverableInputError("Le lien doit être une adresse complète, par exemple https://…");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new DeliverableInputError("Le lien doit commencer par https:// ou http://.");
  return url.toString();
}

async function checkReferences(tx: Executor, projectId: string, input: DeliverableInput) {
  const members = (await listProjectMembers(tx, projectId)).filter((m) => input.assigneeIds.includes(m.id));
  if (members.length !== input.assigneeIds.length) throw new DeliverableInputError("Une personne choisie ne fait pas partie du projet.");
  if (members.some((m) => !canOwnDeliverable(m.role))) throw new DeliverableInputError("L’encadreur ne peut pas être responsable d’un livrable.");
  const requirements = input.requirementIds.length
    ? await tx.select({ id: requirement.id, ref: requirement.ref }).from(requirement).where(and(eq(requirement.projectId, projectId), inArray(requirement.id, input.requirementIds))).orderBy(asc(requirement.sortOrder))
    : [];
  if (requirements.length !== input.requirementIds.length) throw new DeliverableInputError("Une exigence choisie n’existe pas.");
  return { members, requirements };
}

function requireManager(actor: Actor) {
  if (!canManageDeliverables(actor.role)) throw new AccessDeniedError("Seul le responsable du projet crée, modifie ou supprime les livrables.");
}

async function logEvent(tx: Executor, actor: Actor, type: string, deliverableId: string, details: Record<string, unknown>) {
  await tx.insert(activityEvent).values({ projectId: actor.projectId, actorId: actor.memberId, type, subjectType: "deliverable", subjectId: deliverableId, details });
}

async function lockDeliverable(tx: Executor, projectId: string, deliverableId: string) {
  const [row] = await tx.select().from(deliverable).where(and(eq(deliverable.projectId, projectId), eq(deliverable.id, deliverableId))).for("update");
  if (!row) throw new DeliverableInputError("Ce livrable n’existe plus.");
  const assignees = await tx.select({ memberId: deliverableAssignment.memberId }).from(deliverableAssignment).where(eq(deliverableAssignment.deliverableId, deliverableId));
  return { row, assigneeIds: assignees.map((a) => a.memberId) };
}

// ------------------------------------------------------------------ gestion par le responsable

export async function createDeliverable(db: Database, actor: Actor, raw: RawDeliverableInput): Promise<string> {
  requireManager(actor);
  const input = normalizeDeliverableInput(raw);
  return db.transaction(async (tx) => {
    const refs = await checkReferences(tx, actor.projectId, input);
    const [created] = await tx
      .insert(deliverable)
      .values({ projectId: actor.projectId, title: input.title, description: input.description, dueWeek: input.dueWeek })
      .returning({ id: deliverable.id });
    if (input.assigneeIds.length) await tx.insert(deliverableAssignment).values(input.assigneeIds.map((memberId) => ({ deliverableId: created.id, memberId })));
    if (input.requirementIds.length) await tx.insert(deliverableRequirement).values(input.requirementIds.map((requirementId) => ({ deliverableId: created.id, requirementId })));
    await logEvent(tx, actor, "deliverable.created", created.id, {
      title: input.title,
      dueWeek: input.dueWeek,
      assignees: refs.members.map((m) => m.name),
      requirements: refs.requirements.map((r) => r.ref),
    });
    return created.id;
  });
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((value) => b.includes(value));

export async function updateDeliverable(db: Database, actor: Actor, deliverableId: string, raw: RawDeliverableInput): Promise<void> {
  requireManager(actor);
  const input = normalizeDeliverableInput(raw);
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockDeliverable(tx, actor.projectId, deliverableId);
    const refs = await checkReferences(tx, actor.projectId, input);
    const allMembers = await listProjectMembers(tx, actor.projectId);
    const nameOf = (id: string) => allMembers.find((m) => m.id === id)?.name ?? "personne retirée du projet";
    const oldRequirements = await tx
      .select({ id: requirement.id, ref: requirement.ref })
      .from(deliverableRequirement)
      .innerJoin(requirement, eq(requirement.id, deliverableRequirement.requirementId))
      .where(eq(deliverableRequirement.deliverableId, deliverableId))
      .orderBy(asc(requirement.sortOrder));

    const changes: { field: string; from: string; to: string }[] = [];
    const show = (v: unknown) => (v === null || v === "" ? "—" : String(v));
    if (row.title !== input.title) changes.push({ field: "Titre", from: row.title, to: input.title });
    if ((row.description ?? null) !== input.description) changes.push({ field: "Description", from: row.description ? "modifiée" : "—", to: input.description ? "modifiée" : "—" });
    if ((row.dueWeek ?? null) !== input.dueWeek) changes.push({ field: "Échéance", from: row.dueWeek ? `S${row.dueWeek}` : "—", to: show(input.dueWeek ? `S${input.dueWeek}` : null) });
    const listText = (values: string[]) => (values.length ? values.join(", ") : "aucune");
    const requirementsChanged = !sameSet(oldRequirements.map((r) => r.id), input.requirementIds);
    if (requirementsChanged) changes.push({ field: "Exigences", from: listText(oldRequirements.map((r) => r.ref)), to: listText(refs.requirements.map((r) => r.ref)) });

    if (changes.length) {
      await tx.update(deliverable).set({ title: input.title, description: input.description, dueWeek: input.dueWeek }).where(eq(deliverable.id, deliverableId));
      if (requirementsChanged) {
        await tx.delete(deliverableRequirement).where(eq(deliverableRequirement.deliverableId, deliverableId));
        if (input.requirementIds.length) await tx.insert(deliverableRequirement).values(input.requirementIds.map((requirementId) => ({ deliverableId, requirementId })));
      }
      await logEvent(tx, actor, "deliverable.updated", deliverableId, { changes });
    }

    const added = input.assigneeIds.filter((id) => !assigneeIds.includes(id));
    const removed = assigneeIds.filter((id) => !input.assigneeIds.includes(id));
    if (added.length || removed.length) {
      if (removed.length) await tx.delete(deliverableAssignment).where(and(eq(deliverableAssignment.deliverableId, deliverableId), inArray(deliverableAssignment.memberId, removed)));
      if (added.length) await tx.insert(deliverableAssignment).values(added.map((memberId) => ({ deliverableId, memberId })));
      await logEvent(tx, actor, "deliverable.assignments_changed", deliverableId, { added: added.map(nameOf), removed: removed.map(nameOf) });
    }
  });
}

/** Un livrable qui a déjà une soumission n'est jamais supprimé : son historique doit rester. */
export async function deleteDeliverable(db: Database, actor: Actor, deliverableId: string): Promise<void> {
  requireManager(actor);
  await db.transaction(async (tx) => {
    const { row } = await lockDeliverable(tx, actor.projectId, deliverableId);
    const [existing] = await tx.select({ id: submission.id }).from(submission).where(eq(submission.deliverableId, deliverableId)).limit(1);
    if (existing) throw new DeliverableInputError("Ce livrable a déjà été soumis : il ne peut plus être supprimé, pour conserver l’historique des revues.");
    await tx.delete(deliverable).where(eq(deliverable.id, deliverableId));
    await logEvent(tx, actor, "deliverable.deleted", deliverableId, { title: row.title });
  });
}

export async function reopenDeliverable(db: Database, actor: Actor, deliverableId: string, rawReason: unknown): Promise<void> {
  const reason = cleanText(rawReason, "Le motif", 2000, true)!;
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockDeliverable(tx, actor.projectId, deliverableId);
    assertCanReopen(actor, { status: row.status, assigneeIds });
    await tx.update(deliverable).set({ status: "en_cours" }).where(eq(deliverable.id, deliverableId));
    await logEvent(tx, actor, "deliverable.reopened", deliverableId, { comment: reason, from: deliverableStatusLabels.rejete, to: deliverableStatusLabels.en_cours });
  });
}

// ------------------------------------------------------------------ soumissions et revues

export async function submitDeliverable(
  db: Database,
  actor: Actor,
  deliverableId: string,
  raw: { title: unknown; comment: unknown; externalUrl: unknown; files?: unknown },
): Promise<void> {
  const title = cleanText(raw.title, "Le titre de la version", 200, true)!.replace(/\s+/g, " ");
  const comment = cleanText(raw.comment, "Le commentaire", 4000, true)!;
  const externalUrl = normalizeUrl(raw.externalUrl);
  // Fichiers déjà envoyés au stockage par le navigateur : revérifiés ici, hors transaction (appels réseau).
  const files = await verifyUploadedFiles(deliverableFilePrefix(deliverableId), parseFileList(raw.files));
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockDeliverable(tx, actor.projectId, deliverableId);
    assertCanSubmit(actor, { status: row.status, assigneeIds });
    const [last] = await tx.select({ version: max(submission.version) }).from(submission).where(eq(submission.deliverableId, deliverableId));
    const version = (last?.version ?? 0) + 1;
    const [created] = await tx.insert(submission).values({ deliverableId, version, authorId: actor.memberId, title, comment, externalUrl }).returning({ id: submission.id });
    await attachFilesToSubmission(tx, actor.projectId, created.id, files);
    await tx.update(deliverable).set({ status: "soumis" }).where(eq(deliverable.id, deliverableId));
    await logEvent(tx, actor, "deliverable.submitted", deliverableId, { version, title, ...(files.length ? { files: files.map((f) => f.name) } : {}) });
  });
}

export async function reviewDeliverable(db: Database, actor: Actor, deliverableId: string, rawDecision: unknown, rawComment: unknown): Promise<void> {
  const decision = String(rawDecision ?? "") as ReviewDecision;
  if (!reviewDecisions.includes(decision)) throw new DeliverableInputError("Décision inconnue.");
  const comment = cleanText(rawComment, "Le commentaire de revue", 4000, true)!;
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockDeliverable(tx, actor.projectId, deliverableId);
    assertCanReview(actor, { status: row.status, assigneeIds });
    const [pending] = await tx
      .select({ id: submission.id, version: submission.version })
      .from(submission)
      .leftJoin(review, eq(review.submissionId, submission.id))
      .where(and(eq(submission.deliverableId, deliverableId), isNull(review.id)))
      .orderBy(desc(submission.version))
      .limit(1);
    if (!pending) throw new DeliverableInputError("Aucune version de ce livrable n’attend de revue.");
    const next = statusAfterDecision[decision];
    await tx.insert(review).values({ submissionId: pending.id, reviewerId: actor.memberId, decision, comment });
    await tx.update(deliverable).set({ status: next }).where(eq(deliverable.id, deliverableId));
    await logEvent(tx, actor, "review.recorded", deliverableId, { version: pending.version, decision, comment });
  });
}
