/**
 * Cas d'usage des tâches : lecture, création, modification, suppression et changements d'état.
 * Chaque mutation vérifie les règles de `task-rules.ts`, s'exécute dans une transaction
 * et inscrit son événement au journal (`activity_event`).
 *
 * Sans dépendance à Next.js : les actions serveur fournissent la personne connectée.
 */
import { and, asc, count, eq, inArray } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { activityEvent, plannedResponsibility, projectMember, task, taskAssignment, user, week } from "@/server/db/schema";
import { AccessDeniedError, type MemberRole } from "@/server/domain/permissions";
import {
  applyTaskAction,
  canBeAssigned,
  canManageTasks,
  type TaskAction,
  type TaskActor,
  taskPriorities,
  type TaskPriority,
  taskPriorityLabels,
  type TaskStatus,
  taskStatusLabels,
} from "@/server/domain/task-rules";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
type Executor = Database | Tx;

export type Actor = TaskActor & { projectId: string };

export class TaskInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskInputError";
  }
}

// ------------------------------------------------------------------ lecture

export type MemberSummary = { id: string; name: string; initials: string; role: MemberRole; planRef: string | null };

export async function listProjectMembers(db: Executor, projectId: string): Promise<MemberSummary[]> {
  return db
    .select({ id: projectMember.id, name: user.name, initials: projectMember.initials, role: projectMember.role, planRef: projectMember.planRef })
    .from(projectMember)
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(eq(projectMember.projectId, projectId))
    .orderBy(asc(projectMember.planRef), asc(user.name));
}

export type TaskSummary = {
  id: string;
  title: string;
  weekNumber: number;
  status: TaskStatus;
  priority: TaskPriority;
  dueWeek: number | null;
  plannedResponsibilityId: string | null;
  assignees: Pick<MemberSummary, "id" | "name" | "initials" | "planRef">[];
};

export async function listTasks(db: Executor, projectId: string): Promise<TaskSummary[]> {
  const rows = await db
    .select({
      id: task.id,
      title: task.title,
      weekNumber: task.weekNumber,
      status: task.status,
      priority: task.priority,
      dueWeek: task.dueWeek,
      plannedResponsibilityId: task.plannedResponsibilityId,
    })
    .from(task)
    .where(eq(task.projectId, projectId))
    .orderBy(asc(task.weekNumber), asc(task.createdAt));
  if (!rows.length) return [];

  const assignments = await db
    .select({ taskId: taskAssignment.taskId, id: projectMember.id, name: user.name, initials: projectMember.initials, planRef: projectMember.planRef })
    .from(taskAssignment)
    .innerJoin(projectMember, eq(projectMember.id, taskAssignment.memberId))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(inArray(taskAssignment.taskId, rows.map((row) => row.id)));

  return rows.map((row) => ({
    ...row,
    assignees: assignments.filter((a) => a.taskId === row.id).map(({ id, name, initials, planRef }) => ({ id, name, initials, planRef })),
  }));
}

export type TaskEvent = { id: string; type: string; actorName: string; details: Record<string, unknown> | null; createdAt: Date };

export type TaskDetail = TaskSummary & {
  description: string | null;
  blockedFromStatus: TaskStatus | null;
  estimatedHours: string | null;
  weekTitle: string;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
  plannedResponsibility: { planRef: string; weekNumber: number; description: string } | null;
  events: TaskEvent[];
};

export async function getTaskDetail(db: Executor, projectId: string, taskId: string): Promise<TaskDetail | null> {
  const [row] = await db
    .select({
      id: task.id,
      title: task.title,
      description: task.description,
      weekNumber: task.weekNumber,
      weekTitle: week.title,
      status: task.status,
      blockedFromStatus: task.blockedFromStatus,
      priority: task.priority,
      dueWeek: task.dueWeek,
      estimatedHours: task.estimatedHours,
      plannedResponsibilityId: task.plannedResponsibilityId,
      createdByName: user.name,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    })
    .from(task)
    .innerJoin(week, and(eq(week.projectId, task.projectId), eq(week.number, task.weekNumber)))
    .innerJoin(projectMember, eq(projectMember.id, task.createdBy))
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(and(eq(task.projectId, projectId), eq(task.id, taskId)));
  if (!row) return null;

  const [assignees, events, planned] = await Promise.all([
    db
      .select({ id: projectMember.id, name: user.name, initials: projectMember.initials, planRef: projectMember.planRef })
      .from(taskAssignment)
      .innerJoin(projectMember, eq(projectMember.id, taskAssignment.memberId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(eq(taskAssignment.taskId, taskId)),
    db
      .select({ id: activityEvent.id, type: activityEvent.type, actorName: user.name, details: activityEvent.details, createdAt: activityEvent.createdAt })
      .from(activityEvent)
      .innerJoin(projectMember, eq(projectMember.id, activityEvent.actorId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(and(eq(activityEvent.subjectType, "task"), eq(activityEvent.subjectId, taskId)))
      .orderBy(asc(activityEvent.createdAt)),
    row.plannedResponsibilityId
      ? db
          .select({ planRef: plannedResponsibility.planRef, weekNumber: plannedResponsibility.weekNumber, description: plannedResponsibility.description })
          .from(plannedResponsibility)
          .where(eq(plannedResponsibility.id, row.plannedResponsibilityId))
      : Promise.resolve([]),
  ]);

  return { ...row, assignees, events, plannedResponsibility: planned[0] ?? null };
}

export type PlannedResponsibilityRow = { id: string; weekNumber: number; planRef: string; description: string; taskCount: number };

/** Responsabilités du plan avec le nombre de tâches déjà créées à partir de chacune. */
export async function listPlannedResponsibilities(db: Executor, projectId: string): Promise<PlannedResponsibilityRow[]> {
  return db
    .select({
      id: plannedResponsibility.id,
      weekNumber: plannedResponsibility.weekNumber,
      planRef: plannedResponsibility.planRef,
      description: plannedResponsibility.description,
      taskCount: count(task.id),
    })
    .from(plannedResponsibility)
    .leftJoin(task, eq(task.plannedResponsibilityId, plannedResponsibility.id))
    .where(eq(plannedResponsibility.projectId, projectId))
    .groupBy(plannedResponsibility.id)
    .orderBy(asc(plannedResponsibility.weekNumber), asc(plannedResponsibility.planRef));
}

export async function getPlannedResponsibility(db: Executor, projectId: string, id: string) {
  const [row] = await db
    .select({ id: plannedResponsibility.id, weekNumber: plannedResponsibility.weekNumber, planRef: plannedResponsibility.planRef, description: plannedResponsibility.description })
    .from(plannedResponsibility)
    .where(and(eq(plannedResponsibility.projectId, projectId), eq(plannedResponsibility.id, id)));
  return row ?? null;
}

export async function listWeeks(db: Executor, projectId: string) {
  return db.select({ number: week.number, title: week.title }).from(week).where(eq(week.projectId, projectId)).orderBy(asc(week.number));
}

// ------------------------------------------------------------------ saisie

export type TaskInput = {
  title: string;
  description: string | null;
  weekNumber: number;
  dueWeek: number | null;
  priority: TaskPriority;
  estimatedHours: string | null;
  assigneeIds: string[];
  plannedResponsibilityId: string | null;
};

export type RawTaskInput = Record<keyof TaskInput, unknown>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function weekValue(value: unknown, label: string, required: boolean): number | null {
  const text = String(value ?? "").trim();
  if (!text) {
    if (required) throw new TaskInputError(`Choisissez ${label}.`);
    return null;
  }
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1 || n > 24) throw new TaskInputError(`${label[0].toUpperCase()}${label.slice(1)} doit être comprise entre S1 et S24.`);
  return n;
}

/** Normalise et valide la saisie du formulaire ; lève TaskInputError avec un message affichable. */
export function normalizeTaskInput(raw: RawTaskInput): TaskInput {
  const title = String(raw.title ?? "").trim().replace(/\s+/g, " ");
  if (!title) throw new TaskInputError("Le titre est obligatoire.");
  if (title.length > 200) throw new TaskInputError("Le titre ne doit pas dépasser 200 caractères.");

  const description = String(raw.description ?? "").trim();
  if (description.length > 4000) throw new TaskInputError("La description ne doit pas dépasser 4 000 caractères.");

  const weekNumber = weekValue(raw.weekNumber, "la semaine", true)!;
  const dueWeek = weekValue(raw.dueWeek, "la semaine d’échéance", false);
  if (dueWeek !== null && dueWeek < weekNumber) throw new TaskInputError("L’échéance ne peut pas précéder la semaine de la tâche.");

  const priority = String(raw.priority ?? "normale") as TaskPriority;
  if (!taskPriorities.includes(priority)) throw new TaskInputError("Priorité inconnue.");

  const hoursText = String(raw.estimatedHours ?? "").trim().replace(",", ".");
  let estimatedHours: string | null = null;
  if (hoursText) {
    const hours = Number(hoursText);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 999.9) throw new TaskInputError("La durée estimée doit être un nombre d’heures entre 0,1 et 999,9.");
    estimatedHours = (Math.round(hours * 10) / 10).toFixed(1);
  }

  const assigneeIds = [...new Set((Array.isArray(raw.assigneeIds) ? raw.assigneeIds : []).map(String))];
  if (assigneeIds.some((id) => !UUID.test(id))) throw new TaskInputError("Affectation invalide.");

  const plannedText = String(raw.plannedResponsibilityId ?? "").trim();
  if (plannedText && !UUID.test(plannedText)) throw new TaskInputError("Responsabilité du plan invalide.");

  return { title, description: description || null, weekNumber, dueWeek, priority, estimatedHours, assigneeIds, plannedResponsibilityId: plannedText || null };
}

async function checkAssignees(tx: Executor, projectId: string, ids: string[]) {
  if (!ids.length) return [] as MemberSummary[];
  const members = (await listProjectMembers(tx, projectId)).filter((m) => ids.includes(m.id));
  if (members.length !== ids.length) throw new TaskInputError("Une personne affectée ne fait pas partie du projet.");
  if (members.some((m) => !canBeAssigned(m.role))) throw new TaskInputError("L’encadreur ne peut pas être affecté à une tâche.");
  return members;
}

function requireManager(actor: Actor) {
  if (!canManageTasks(actor.role)) throw new AccessDeniedError("Seul le responsable du projet crée, modifie ou supprime les tâches.");
}

async function logEvent(tx: Executor, actor: Actor, type: string, taskId: string, details: Record<string, unknown>) {
  await tx.insert(activityEvent).values({ projectId: actor.projectId, actorId: actor.memberId, type, subjectType: "task", subjectId: taskId, details });
}

// ------------------------------------------------------------------ mutations

export async function createTask(db: Database, actor: Actor, raw: RawTaskInput): Promise<string> {
  requireManager(actor);
  const input = normalizeTaskInput(raw);
  return db.transaction(async (tx) => {
    const members = await checkAssignees(tx, actor.projectId, input.assigneeIds);
    if (input.plannedResponsibilityId && !(await getPlannedResponsibility(tx, actor.projectId, input.plannedResponsibilityId))) {
      throw new TaskInputError("Cette responsabilité du plan n’existe pas.");
    }
    const [created] = await tx
      .insert(task)
      .values({
        projectId: actor.projectId,
        weekNumber: input.weekNumber,
        title: input.title,
        description: input.description,
        priority: input.priority,
        dueWeek: input.dueWeek,
        estimatedHours: input.estimatedHours,
        plannedResponsibilityId: input.plannedResponsibilityId,
        createdBy: actor.memberId,
      })
      .returning({ id: task.id });
    if (input.assigneeIds.length) {
      await tx.insert(taskAssignment).values(input.assigneeIds.map((memberId) => ({ taskId: created.id, memberId })));
    }
    await logEvent(tx, actor, "task.created", created.id, {
      title: input.title,
      weekNumber: input.weekNumber,
      assignees: members.map((m) => m.name),
      fromPlan: Boolean(input.plannedResponsibilityId),
    });
    return created.id;
  });
}

async function lockTask(tx: Executor, projectId: string, taskId: string) {
  const [row] = await tx
    .select()
    .from(task)
    .where(and(eq(task.projectId, projectId), eq(task.id, taskId)))
    .for("update");
  if (!row) throw new TaskInputError("Cette tâche n’existe plus.");
  const assignees = await tx.select({ memberId: taskAssignment.memberId }).from(taskAssignment).where(eq(taskAssignment.taskId, taskId));
  return { row, assigneeIds: assignees.map((a) => a.memberId) };
}

export async function updateTask(db: Database, actor: Actor, taskId: string, raw: RawTaskInput): Promise<void> {
  requireManager(actor);
  const input = normalizeTaskInput(raw);
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockTask(tx, actor.projectId, taskId);
    const members = await checkAssignees(tx, actor.projectId, input.assigneeIds);
    const allMembers = await listProjectMembers(tx, actor.projectId);
    const nameOf = (id: string) => allMembers.find((m) => m.id === id)?.name ?? "personne retirée du projet";

    const changes: { field: string; from: string; to: string }[] = [];
    const compare = (field: string, from: unknown, to: unknown, show: (v: unknown) => string = (v) => (v === null || v === "" ? "—" : String(v))) => {
      if ((from ?? null) !== (to ?? null)) changes.push({ field, from: show(from), to: show(to) });
    };
    compare("Titre", row.title, input.title);
    compare("Description", row.description, input.description, (v) => (v ? "modifiée" : "—"));
    compare("Semaine", row.weekNumber, input.weekNumber, (v) => `S${v}`);
    compare("Échéance", row.dueWeek, input.dueWeek, (v) => (v ? `S${v}` : "—"));
    compare("Priorité", row.priority, input.priority, (v) => taskPriorityLabels[v as TaskPriority]);
    compare("Durée estimée", row.estimatedHours, input.estimatedHours, (v) => (v ? `${String(v).replace(".", ",")} h` : "—"));

    if (changes.length) {
      await tx
        .update(task)
        .set({ title: input.title, description: input.description, weekNumber: input.weekNumber, dueWeek: input.dueWeek, priority: input.priority, estimatedHours: input.estimatedHours })
        .where(eq(task.id, taskId));
      await logEvent(tx, actor, "task.updated", taskId, { changes });
    }

    const added = input.assigneeIds.filter((id) => !assigneeIds.includes(id));
    const removed = assigneeIds.filter((id) => !input.assigneeIds.includes(id));
    if (removed.length) await tx.delete(taskAssignment).where(and(eq(taskAssignment.taskId, taskId), inArray(taskAssignment.memberId, removed)));
    if (added.length) await tx.insert(taskAssignment).values(added.map((memberId) => ({ taskId, memberId })));
    if (added.length || removed.length) {
      await logEvent(tx, actor, "task.assignments_changed", taskId, {
        added: added.map((id) => members.find((m) => m.id === id)?.name ?? nameOf(id)),
        removed: removed.map(nameOf),
      });
    }
  });
}

export async function deleteTask(db: Database, actor: Actor, taskId: string): Promise<void> {
  requireManager(actor);
  await db.transaction(async (tx) => {
    const { row } = await lockTask(tx, actor.projectId, taskId);
    await tx.delete(task).where(eq(task.id, taskId));
    // Le journal garde la trace de la suppression, même si la tâche n'existe plus.
    await logEvent(tx, actor, "task.deleted", taskId, { title: row.title, weekNumber: row.weekNumber });
  });
}

export async function changeTaskStatus(db: Database, actor: Actor, taskId: string, action: TaskAction, comment: string): Promise<void> {
  const text = comment.trim();
  if (text.length > 2000) throw new TaskInputError("Le commentaire ne doit pas dépasser 2 000 caractères.");
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockTask(tx, actor.projectId, taskId);
    const next = applyTaskAction(actor, { status: row.status, blockedFromStatus: row.blockedFromStatus, assigneeIds }, action, text);
    await tx.update(task).set(next).where(eq(task.id, taskId));
    await logEvent(tx, actor, "task.status_changed", taskId, {
      action,
      from: row.status,
      to: next.status,
      fromLabel: taskStatusLabels[row.status],
      toLabel: taskStatusLabels[next.status],
      ...(text ? { comment: text } : {}),
    });
  });
}
