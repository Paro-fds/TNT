/**
 * Règles métier des tâches (docs/02) : états, transitions et autorisations.
 * Pures et indépendantes de Next.js et de la base : les cas d'usage serveur les appliquent
 * avant toute mutation, quel que soit l'écran qui la demande.
 */
import type { MemberRole } from "./permissions";

export const taskStatuses = ["a_faire", "en_cours", "en_revision", "terminee", "bloquee"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

export const taskStatusLabels: Record<TaskStatus, string> = {
  a_faire: "À faire",
  en_cours: "En cours",
  en_revision: "En révision",
  terminee: "Terminée",
  bloquee: "Bloquée",
};

export const taskPriorities = ["basse", "normale", "haute"] as const;
export type TaskPriority = (typeof taskPriorities)[number];

export const taskPriorityLabels: Record<TaskPriority, string> = {
  basse: "Basse",
  normale: "Normale",
  haute: "Haute",
};

export type TaskAction = "start" | "submit" | "withdraw" | "approve" | "refuse" | "block" | "unblock";

export const taskActionLabels: Record<TaskAction, string> = {
  start: "Commencer",
  submit: "Soumettre pour révision",
  withdraw: "Reprendre la tâche",
  approve: "Approuver la clôture",
  refuse: "Refuser la clôture",
  block: "Bloquer",
  unblock: "Débloquer",
};

/** Actions qui exigent un texte : commentaire de refus ou motif de blocage et de déblocage. */
export const actionsRequiringComment: ReadonlySet<TaskAction> = new Set<TaskAction>(["refuse", "block", "unblock"]);

export type TaskActor = { memberId: string; role: MemberRole };
export type TaskState = {
  status: TaskStatus;
  blockedFromStatus: TaskStatus | null;
  assigneeIds: readonly string[];
  /** Nombre de tâches dont celle-ci dépend et qui ne sont pas encore terminées. */
  openDependencyCount?: number;
};

export class TaskRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskRuleError";
  }
}

/** Seul le responsable crée, modifie, supprime et affecte les tâches, et juge leur clôture. */
export function canManageTasks(role: MemberRole): boolean {
  return role === "responsable";
}

/** Rôles qui peuvent être affectés à une tâche : l'encadreur supervise sans exécuter. */
export function canBeAssigned(role: MemberRole): boolean {
  return role !== "encadreur";
}

function isAssignee(actor: TaskActor, task: TaskState) {
  return task.assigneeIds.includes(actor.memberId);
}

/** États depuis lesquels une tâche peut être bloquée. */
const blockableStatuses: ReadonlySet<TaskStatus> = new Set<TaskStatus>(["a_faire", "en_cours", "en_revision"]);

/**
 * Actions permises à cette personne sur cette tâche, dans l'ordre d'affichage.
 * - Un membre affecté fait avancer, reprend, bloque ou débloque sa tâche (état seulement).
 * - Le responsable approuve ou refuse la clôture, et peut bloquer ou débloquer toute tâche.
 * - L'encadreur ne modifie aucune tâche.
 */
export function availableTaskActions(actor: TaskActor, task: TaskState): TaskAction[] {
  if (actor.role === "encadreur") return [];
  const assignee = isAssignee(actor, task);
  const manager = canManageTasks(actor.role);
  const actions: TaskAction[] = [];

  // Une tâche ne démarre que lorsque toutes celles dont elle dépend sont terminées.
  if (assignee && task.status === "a_faire" && !task.openDependencyCount) actions.push("start");
  if (assignee && task.status === "en_cours") actions.push("submit");
  if (manager && task.status === "en_revision") actions.push("approve", "refuse");
  if (assignee && task.status === "en_revision") actions.push("withdraw");
  if ((assignee || manager) && blockableStatuses.has(task.status)) actions.push("block");
  if ((assignee || manager) && task.status === "bloquee") actions.push("unblock");
  return actions;
}

/** Nouvel état après une action autorisée ; lève TaskRuleError sinon. */
export function applyTaskAction(
  actor: TaskActor,
  task: TaskState,
  action: TaskAction,
  comment: string,
): { status: TaskStatus; blockedFromStatus: TaskStatus | null } {
  if (action === "start" && task.status === "a_faire" && task.openDependencyCount) {
    throw new TaskRuleError(
      `Cette tâche ne peut pas commencer : ${task.openDependencyCount > 1 ? `${task.openDependencyCount} tâches dont elle dépend ne sont pas terminées` : "une tâche dont elle dépend n’est pas terminée"}.`,
    );
  }
  if (!availableTaskActions(actor, task).includes(action)) {
    throw new TaskRuleError(
      task.status === "terminee"
        ? "Cette tâche est terminée : son état ne change plus."
        : `Action « ${taskActionLabels[action]} » impossible : la tâche est « ${taskStatusLabels[task.status]} » ou vous n’y êtes pas autorisé.`,
    );
  }
  if (actionsRequiringComment.has(action) && !comment.trim()) {
    throw new TaskRuleError(action === "refuse" ? "Un commentaire est obligatoire pour refuser la clôture." : "Indiquez le motif.");
  }

  switch (action) {
    case "start":
    case "withdraw":
    case "refuse":
      return { status: "en_cours", blockedFromStatus: null };
    case "submit":
      return { status: "en_revision", blockedFromStatus: null };
    case "approve":
      return { status: "terminee", blockedFromStatus: null };
    case "block":
      return { status: "bloquee", blockedFromStatus: task.status };
    case "unblock":
      return { status: task.blockedFromStatus ?? "a_faire", blockedFromStatus: null };
  }
}

/**
 * Vrai si ajouter « taskId dépend de dependsOn » créerait un cycle, c'est-à-dire si `taskId`
 * est déjà atteignable depuis l'une des tâches de `dependsOn` en suivant les dépendances existantes.
 */
export function createsDependencyCycle(taskId: string, dependsOn: readonly string[], edges: readonly { taskId: string; dependsOnTaskId: string }[]): boolean {
  if (dependsOn.includes(taskId)) return true;
  const next = new Map<string, string[]>();
  for (const edge of edges) {
    if (edge.taskId === taskId) continue; // les dépendances actuelles de la tâche sont remplacées
    next.set(edge.taskId, [...(next.get(edge.taskId) ?? []), edge.dependsOnTaskId]);
  }
  const seen = new Set<string>();
  const stack = [...dependsOn];
  while (stack.length) {
    const current = stack.pop()!;
    if (current === taskId) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...(next.get(current) ?? []));
  }
  return false;
}
