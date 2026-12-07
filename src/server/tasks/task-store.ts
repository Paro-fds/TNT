/**
 * Cas d'usage des tâches : lecture, création, modification, suppression et changements d'état,
 * avec affectations, dépendances, activité et exigences liées.
 * Chaque mutation vérifie les règles de `task-rules.ts`, s'exécute dans une transaction
 * et inscrit son événement au journal (`activity_event`).
 *
 * Sans dépendance à Next.js : les actions serveur fournissent la personne connectée.
 */
import { and, asc, count, eq, inArray, ne } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import {
  activity,
  activityEvent,
  plannedResponsibility,
  projectMember,
  requirement,
  requirementWeek,
  task,
  taskAssignment,
  taskDependency,
  taskRequirement,
  user,
  week,
} from "@/server/db/schema";
import { AccessDeniedError, type MemberRole } from "@/server/domain/permissions";
import {
  applyTaskAction,
  canBeAssigned,
  canManageTasks,
  createsDependencyCycle,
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

// ------------------------------------------------------------------ référentiels

export type MemberSummary = { id: string; name: string; initials: string; role: MemberRole; planRef: string | null };

export async function listProjectMembers(db: Executor, projectId: string): Promise<MemberSummary[]> {
  return db
    .select({ id: projectMember.id, name: user.name, initials: projectMember.initials, role: projectMember.role, planRef: projectMember.planRef })
    .from(projectMember)
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(eq(projectMember.projectId, projectId))
    .orderBy(asc(projectMember.planRef), asc(user.name));
}

export async function listWeeks(db: Executor, projectId: string) {
  return db.select({ number: week.number, title: week.title }).from(week).where(eq(week.projectId, projectId)).orderBy(asc(week.number));
}

export type RequirementOption = { id: string; ref: string; title: string };

export async function listRequirements(db: Executor, projectId: string): Promise<RequirementOption[]> {
  return db.select({ id: requirement.id, ref: requirement.ref, title: requirement.title }).from(requirement).where(eq(requirement.projectId, projectId)).orderBy(asc(requirement.sortOrder));
}

/** Exigences rattachées à une semaine par le plan (principales et connexes). */
export async function requirementIdsForWeek(db: Executor, projectId: string, weekNumber: number): Promise<string[]> {
  const rows = await db
    .select({ id: requirement.id })
    .from(requirementWeek)
    .innerJoin(requirement, eq(requirement.id, requirementWeek.requirementId))
    .where(and(eq(requirement.projectId, projectId), eq(requirementWeek.weekNumber, weekNumber)));
  return rows.map((row) => row.id);
}

export type ActivityOption = { id: string; weekNumber: number; title: string; taskCount: number };

export async function listActivities(db: Executor, projectId: string): Promise<ActivityOption[]> {
  return db
    .select({ id: activity.id, weekNumber: activity.weekNumber, title: activity.title, taskCount: count(task.id) })
    .from(activity)
    .leftJoin(task, eq(task.activityId, activity.id))
    .where(eq(activity.projectId, projectId))
    .groupBy(activity.id)
    .orderBy(asc(activity.weekNumber), asc(activity.createdAt));
}

// ------------------------------------------------------------------ lecture des tâches

type Person = Pick<MemberSummary, "id" | "name" | "initials" | "planRef">;

export type TaskSummary = {
  id: string;
  title: string;
  weekNumber: number;
  status: TaskStatus;
  priority: TaskPriority;
  dueWeek: number | null;
  plannedResponsibilityId: string | null;
  activityTitle: string | null;
  assignees: Person[];
  requirementRefs: string[];
  /** Tâches dont celle-ci dépend et qui ne sont pas terminées. */
  openDependencyCount: number;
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
      activityTitle: activity.title,
    })
    .from(task)
    .leftJoin(activity, eq(activity.id, task.activityId))
    .where(eq(task.projectId, projectId))
    .orderBy(asc(task.weekNumber), asc(task.createdAt));
  if (!rows.length) return [];
  const ids = rows.map((row) => row.id);
  const statusOf = new Map(rows.map((row) => [row.id, row.status]));

  const [assignments, requirements, dependencies] = await Promise.all([
    db
      .select({ taskId: taskAssignment.taskId, id: projectMember.id, name: user.name, initials: projectMember.initials, planRef: projectMember.planRef })
      .from(taskAssignment)
      .innerJoin(projectMember, eq(projectMember.id, taskAssignment.memberId))
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(inArray(taskAssignment.taskId, ids)),
    db
      .select({ taskId: taskRequirement.taskId, ref: requirement.ref, sortOrder: requirement.sortOrder })
      .from(taskRequirement)
      .innerJoin(requirement, eq(requirement.id, taskRequirement.requirementId))
      .where(inArray(taskRequirement.taskId, ids))
      .orderBy(asc(requirement.sortOrder)),
    db.select().from(taskDependency).where(inArray(taskDependency.taskId, ids)),
  ]);

  return rows.map((row) => ({
    ...row,
    assignees: assignments.filter((a) => a.taskId === row.id).map(({ id, name, initials, planRef }) => ({ id, name, initials, planRef })),
    requirementRefs: requirements.filter((r) => r.taskId === row.id).map((r) => r.ref),
    openDependencyCount: dependencies.filter((d) => d.taskId === row.id && statusOf.get(d.dependsOnTaskId) !== "terminee").length,
  }));
}

export type TaskEvent = { id: string; type: string; actorName: string; details: Record<string, unknown> | null; createdAt: Date };
export type LinkedTask = { id: string; title: string; weekNumber: number; status: TaskStatus };

export type TaskDetail = Omit<TaskSummary, "requirementRefs" | "activityTitle"> & {
  description: string | null;
  blockedFromStatus: TaskStatus | null;
  estimatedHours: string | null;
  weekTitle: string;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
  activity: { id: string; title: string } | null;
  requirements: { id: string; ref: string; title: string }[];
  dependencies: LinkedTask[];
  dependents: LinkedTask[];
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
      activityId: task.activityId,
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

  const linked = { id: task.id, title: task.title, weekNumber: task.weekNumber, status: task.status };
  const [assignees, events, planned, activityRows, requirements, dependencies, dependents] = await Promise.all([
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
    row.activityId ? db.select({ id: activity.id, title: activity.title }).from(activity).where(eq(activity.id, row.activityId)) : Promise.resolve([]),
    db
      .select({ id: requirement.id, ref: requirement.ref, title: requirement.title })
      .from(taskRequirement)
      .innerJoin(requirement, eq(requirement.id, taskRequirement.requirementId))
      .where(eq(taskRequirement.taskId, taskId))
      .orderBy(asc(requirement.sortOrder)),
    db.select(linked).from(taskDependency).innerJoin(task, eq(task.id, taskDependency.dependsOnTaskId)).where(eq(taskDependency.taskId, taskId)).orderBy(asc(task.weekNumber)),
    db.select(linked).from(taskDependency).innerJoin(task, eq(task.id, taskDependency.taskId)).where(eq(taskDependency.dependsOnTaskId, taskId)).orderBy(asc(task.weekNumber)),
  ]);

  const rest: Omit<typeof row, "activityId"> & { activityId?: string | null } = { ...row };
  delete rest.activityId;
  return {
    ...rest,
    assignees,
    events,
    activity: activityRows[0] ?? null,
    requirements,
    dependencies,
    dependents,
    openDependencyCount: dependencies.filter((d) => d.status !== "terminee").length,
    plannedResponsibility: planned[0] ?? null,
  };
}

/** Autres tâches du projet, pour choisir des dépendances. */
export async function listTaskOptions(db: Executor, projectId: string, excludeId?: string): Promise<LinkedTask[]> {
  return db
    .select({ id: task.id, title: task.title, weekNumber: task.weekNumber, status: task.status })
    .from(task)
    .where(excludeId ? and(eq(task.projectId, projectId), ne(task.id, excludeId)) : eq(task.projectId, projectId))
    .orderBy(asc(task.weekNumber), asc(task.createdAt));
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
  activityId: string | null;
  requirementIds: string[];
  dependencyIds: string[];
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

function idList(value: unknown, label: string): string[] {
  const ids = [...new Set((Array.isArray(value) ? value : []).map(String).filter(Boolean))];
  if (ids.some((id) => !UUID.test(id))) throw new TaskInputError(`${label} invalide.`);
  return ids;
}

function optionalId(value: unknown, label: string): string | null {
  const text = String(value ?? "").trim();
  if (text && !UUID.test(text)) throw new TaskInputError(`${label} invalide.`);
  return text || null;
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

  return {
    title,
    description: description || null,
    weekNumber,
    dueWeek,
    priority,
    estimatedHours,
    assigneeIds: idList(raw.assigneeIds, "Affectation"),
    plannedResponsibilityId: optionalId(raw.plannedResponsibilityId, "Responsabilité du plan"),
    activityId: optionalId(raw.activityId, "Activité"),
    requirementIds: idList(raw.requirementIds, "Exigence"),
    dependencyIds: idList(raw.dependencyIds, "Dépendance"),
  };
}

/** Vérifie que toutes les références existent dans le projet ; renvoie de quoi écrire le journal. */
async function checkReferences(tx: Executor, projectId: string, input: TaskInput, taskId: string | null) {
  const members = (await listProjectMembers(tx, projectId)).filter((m) => input.assigneeIds.includes(m.id));
  if (members.length !== input.assigneeIds.length) throw new TaskInputError("Une personne affectée ne fait pas partie du projet.");
  if (members.some((m) => !canBeAssigned(m.role))) throw new TaskInputError("L’encadreur ne peut pas être affecté à une tâche.");

  let activityTitle: string | null = null;
  if (input.activityId) {
    const [found] = await tx.select({ title: activity.title, weekNumber: activity.weekNumber }).from(activity).where(and(eq(activity.projectId, projectId), eq(activity.id, input.activityId)));
    if (!found) throw new TaskInputError("Cette activité n’existe plus.");
    if (found.weekNumber !== input.weekNumber) throw new TaskInputError(`L’activité « ${found.title} » appartient à S${found.weekNumber} : choisissez une activité de S${input.weekNumber}.`);
    activityTitle = found.title;
  }

  const requirements = input.requirementIds.length
    ? await tx.select({ id: requirement.id, ref: requirement.ref }).from(requirement).where(and(eq(requirement.projectId, projectId), inArray(requirement.id, input.requirementIds))).orderBy(asc(requirement.sortOrder))
    : [];
  if (requirements.length !== input.requirementIds.length) throw new TaskInputError("Une exigence choisie n’existe pas.");

  const dependencies = input.dependencyIds.length
    ? await tx.select({ id: task.id, title: task.title }).from(task).where(and(eq(task.projectId, projectId), inArray(task.id, input.dependencyIds)))
    : [];
  if (dependencies.length !== input.dependencyIds.length) throw new TaskInputError("Une tâche choisie comme dépendance n’existe plus.");
  if (taskId) {
    const edges = await tx
      .select({ taskId: taskDependency.taskId, dependsOnTaskId: taskDependency.dependsOnTaskId })
      .from(taskDependency)
      .innerJoin(task, eq(task.id, taskDependency.taskId))
      .where(eq(task.projectId, projectId));
    if (createsDependencyCycle(taskId, input.dependencyIds, edges)) {
      throw new TaskInputError("Ces dépendances créeraient une boucle : une tâche choisie dépend déjà, directement ou non, de celle-ci.");
    }
  }

  return { members, activityTitle, requirements, dependencies };
}

function requireManager(actor: Actor) {
  if (!canManageTasks(actor.role)) throw new AccessDeniedError("Seul le responsable du projet crée, modifie ou supprime les tâches et les activités.");
}

async function logEvent(tx: Executor, actor: Actor, type: string, subjectType: "task" | "activity", subjectId: string, details: Record<string, unknown>) {
  await tx.insert(activityEvent).values({ projectId: actor.projectId, actorId: actor.memberId, type, subjectType, subjectId, details });
}

async function writeLinks(tx: Executor, taskId: string, input: TaskInput) {
  if (input.requirementIds.length) await tx.insert(taskRequirement).values(input.requirementIds.map((requirementId) => ({ taskId, requirementId })));
  if (input.dependencyIds.length) await tx.insert(taskDependency).values(input.dependencyIds.map((dependsOnTaskId) => ({ taskId, dependsOnTaskId })));
}

// ------------------------------------------------------------------ mutations des tâches

export async function createTask(db: Database, actor: Actor, raw: RawTaskInput): Promise<string> {
  requireManager(actor);
  const input = normalizeTaskInput(raw);
  return db.transaction(async (tx) => {
    const refs = await checkReferences(tx, actor.projectId, input, null);
    if (input.plannedResponsibilityId && !(await getPlannedResponsibility(tx, actor.projectId, input.plannedResponsibilityId))) {
      throw new TaskInputError("Cette responsabilité du plan n’existe pas.");
    }
    const [created] = await tx
      .insert(task)
      .values({
        projectId: actor.projectId,
        weekNumber: input.weekNumber,
        activityId: input.activityId,
        title: input.title,
        description: input.description,
        priority: input.priority,
        dueWeek: input.dueWeek,
        estimatedHours: input.estimatedHours,
        plannedResponsibilityId: input.plannedResponsibilityId,
        createdBy: actor.memberId,
      })
      .returning({ id: task.id });
    if (input.assigneeIds.length) await tx.insert(taskAssignment).values(input.assigneeIds.map((memberId) => ({ taskId: created.id, memberId })));
    await writeLinks(tx, created.id, input);
    await logEvent(tx, actor, "task.created", "task", created.id, {
      title: input.title,
      weekNumber: input.weekNumber,
      assignees: refs.members.map((m) => m.name),
      fromPlan: Boolean(input.plannedResponsibilityId),
      ...(refs.activityTitle ? { activity: refs.activityTitle } : {}),
      requirements: refs.requirements.map((r) => r.ref),
      dependencies: refs.dependencies.map((d) => d.title),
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

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

export async function updateTask(db: Database, actor: Actor, taskId: string, raw: RawTaskInput): Promise<void> {
  requireManager(actor);
  const input = normalizeTaskInput(raw);
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockTask(tx, actor.projectId, taskId);
    const refs = await checkReferences(tx, actor.projectId, input, taskId);
    const allMembers = await listProjectMembers(tx, actor.projectId);
    const nameOf = (id: string) => allMembers.find((m) => m.id === id)?.name ?? "personne retirée du projet";

    const [oldRequirements, oldDependencies, oldActivity] = await Promise.all([
      tx.select({ id: requirement.id, ref: requirement.ref }).from(taskRequirement).innerJoin(requirement, eq(requirement.id, taskRequirement.requirementId)).where(eq(taskRequirement.taskId, taskId)).orderBy(asc(requirement.sortOrder)),
      tx.select({ id: task.id, title: task.title }).from(taskDependency).innerJoin(task, eq(task.id, taskDependency.dependsOnTaskId)).where(eq(taskDependency.taskId, taskId)),
      row.activityId ? tx.select({ title: activity.title }).from(activity).where(eq(activity.id, row.activityId)) : Promise.resolve([]),
    ]);

    const changes: { field: string; from: string; to: string }[] = [];
    const compare = (field: string, from: unknown, to: unknown, show: (v: unknown) => string = (v) => (v === null || v === "" ? "—" : String(v))) => {
      if ((from ?? null) !== (to ?? null)) changes.push({ field, from: show(from), to: show(to) });
    };
    const listText = (values: string[]) => (values.length ? values.join(", ") : "aucune");
    compare("Titre", row.title, input.title);
    compare("Description", row.description, input.description, (v) => (v ? "modifiée" : "—"));
    compare("Semaine", row.weekNumber, input.weekNumber, (v) => `S${v}`);
    compare("Échéance", row.dueWeek, input.dueWeek, (v) => (v ? `S${v}` : "—"));
    compare("Priorité", row.priority, input.priority, (v) => taskPriorityLabels[v as TaskPriority]);
    compare("Durée estimée", row.estimatedHours, input.estimatedHours, (v) => (v ? `${String(v).replace(".", ",")} h` : "—"));
    compare("Activité", oldActivity[0]?.title ?? null, refs.activityTitle);
    const requirementsChanged = !sameSet(oldRequirements.map((r) => r.id), input.requirementIds);
    const dependenciesChanged = !sameSet(oldDependencies.map((d) => d.id), input.dependencyIds);
    if (requirementsChanged) changes.push({ field: "Exigences", from: listText(oldRequirements.map((r) => r.ref)), to: listText(refs.requirements.map((r) => r.ref)) });
    if (dependenciesChanged) changes.push({ field: "Dépendances", from: listText(oldDependencies.map((d) => d.title)), to: listText(refs.dependencies.map((d) => d.title)) });

    if (changes.length) {
      await tx
        .update(task)
        .set({ title: input.title, description: input.description, weekNumber: input.weekNumber, dueWeek: input.dueWeek, priority: input.priority, estimatedHours: input.estimatedHours, activityId: input.activityId })
        .where(eq(task.id, taskId));
      if (requirementsChanged) await tx.delete(taskRequirement).where(eq(taskRequirement.taskId, taskId));
      if (dependenciesChanged) await tx.delete(taskDependency).where(eq(taskDependency.taskId, taskId));
      await writeLinks(tx, taskId, { ...input, requirementIds: requirementsChanged ? input.requirementIds : [], dependencyIds: dependenciesChanged ? input.dependencyIds : [] });
      await logEvent(tx, actor, "task.updated", "task", taskId, { changes });
    }

    const added = input.assigneeIds.filter((id) => !assigneeIds.includes(id));
    const removed = assigneeIds.filter((id) => !input.assigneeIds.includes(id));
    if (removed.length) await tx.delete(taskAssignment).where(and(eq(taskAssignment.taskId, taskId), inArray(taskAssignment.memberId, removed)));
    if (added.length) await tx.insert(taskAssignment).values(added.map((memberId) => ({ taskId, memberId })));
    if (added.length || removed.length) {
      await logEvent(tx, actor, "task.assignments_changed", "task", taskId, { added: added.map(nameOf), removed: removed.map(nameOf) });
    }
  });
}

export async function deleteTask(db: Database, actor: Actor, taskId: string): Promise<void> {
  requireManager(actor);
  await db.transaction(async (tx) => {
    const { row } = await lockTask(tx, actor.projectId, taskId);
    const dependents = await tx.select({ title: task.title }).from(taskDependency).innerJoin(task, eq(task.id, taskDependency.taskId)).where(eq(taskDependency.dependsOnTaskId, taskId));
    await tx.delete(task).where(eq(task.id, taskId));
    // Le journal garde la trace de la suppression, même si la tâche n'existe plus.
    await logEvent(tx, actor, "task.deleted", "task", taskId, { title: row.title, weekNumber: row.weekNumber, releasedDependents: dependents.map((d) => d.title) });
  });
}

export async function changeTaskStatus(db: Database, actor: Actor, taskId: string, action: TaskAction, comment: string): Promise<void> {
  const text = comment.trim();
  if (text.length > 2000) throw new TaskInputError("Le commentaire ne doit pas dépasser 2 000 caractères.");
  await db.transaction(async (tx) => {
    const { row, assigneeIds } = await lockTask(tx, actor.projectId, taskId);
    const [{ open }] = await tx
      .select({ open: count() })
      .from(taskDependency)
      .innerJoin(task, eq(task.id, taskDependency.dependsOnTaskId))
      .where(and(eq(taskDependency.taskId, taskId), ne(task.status, "terminee")));
    const next = applyTaskAction(actor, { status: row.status, blockedFromStatus: row.blockedFromStatus, assigneeIds, openDependencyCount: open }, action, text);
    await tx.update(task).set(next).where(eq(task.id, taskId));
    await logEvent(tx, actor, "task.status_changed", "task", taskId, {
      action,
      from: row.status,
      to: next.status,
      fromLabel: taskStatusLabels[row.status],
      toLabel: taskStatusLabels[next.status],
      ...(text ? { comment: text } : {}),
    });
  });
}

// ------------------------------------------------------------------ activités

function activityTitle(value: unknown): string {
  const title = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!title) throw new TaskInputError("Le titre de l’activité est obligatoire.");
  if (title.length > 160) throw new TaskInputError("Le titre de l’activité ne doit pas dépasser 160 caractères.");
  return title;
}

export async function createActivity(db: Database, actor: Actor, rawWeek: unknown, rawTitle: unknown): Promise<void> {
  requireManager(actor);
  const weekNumber = weekValue(rawWeek, "la semaine", true)!;
  const title = activityTitle(rawTitle);
  await db.transaction(async (tx) => {
    const [created] = await tx.insert(activity).values({ projectId: actor.projectId, weekNumber, title }).returning({ id: activity.id });
    await logEvent(tx, actor, "activity.created", "activity", created.id, { title, weekNumber });
  });
}

export async function renameActivity(db: Database, actor: Actor, activityId: string, rawTitle: unknown): Promise<void> {
  requireManager(actor);
  const title = activityTitle(rawTitle);
  await db.transaction(async (tx) => {
    const [found] = await tx.select({ title: activity.title }).from(activity).where(and(eq(activity.projectId, actor.projectId), eq(activity.id, activityId))).for("update");
    if (!found) throw new TaskInputError("Cette activité n’existe plus.");
    if (found.title === title) return;
    await tx.update(activity).set({ title }).where(eq(activity.id, activityId));
    await logEvent(tx, actor, "activity.renamed", "activity", activityId, { from: found.title, to: title });
  });
}

/** Les tâches de l'activité restent, simplement détachées (clé étrangère « set null »). */
export async function deleteActivity(db: Database, actor: Actor, activityId: string): Promise<void> {
  requireManager(actor);
  await db.transaction(async (tx) => {
    const [found] = await tx.select({ title: activity.title, weekNumber: activity.weekNumber }).from(activity).where(and(eq(activity.projectId, actor.projectId), eq(activity.id, activityId))).for("update");
    if (!found) throw new TaskInputError("Cette activité n’existe plus.");
    const detached = await tx.select({ id: task.id }).from(task).where(eq(task.activityId, activityId));
    await tx.delete(activity).where(eq(activity.id, activityId));
    await logEvent(tx, actor, "activity.deleted", "activity", activityId, { title: found.title, weekNumber: found.weekNumber, detachedTasks: detached.length });
  });
}
