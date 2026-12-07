import type { ReactNode } from "react";
import { taskActionLabels, type TaskAction, type TaskPriority, taskPriorityLabels, type TaskStatus, taskStatusLabels } from "@/server/domain/task-rules";
import type { TaskEvent } from "@/server/tasks/task-store";

export function TaskStatusChip({ status }: { status: TaskStatus }) {
  return <span className={`task-status-chip task-status-${status}`}>{taskStatusLabels[status]}</span>;
}

export function TaskPriorityMark({ priority }: { priority: TaskPriority }) {
  if (priority === "normale") return null;
  return <span className={`task-priority task-priority-${priority}`}>Priorité {taskPriorityLabels[priority].toLowerCase()}</span>;
}

export function TaskAvatars({ people, emptyLabel = "Non affectée" }: { people: { id: string; name: string; initials: string }[]; emptyLabel?: string }) {
  if (!people.length) return <span className="task-muted">{emptyLabel}</span>;
  return (
    <span className="task-avatars">
      {people.map((person) => <span className="task-avatar" key={person.id} title={person.name}>{person.initials}</span>)}
    </span>
  );
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Port-au-Prince" });

export function formatDateTime(date: Date) {
  return dateFormat.format(date);
}

function list(values: unknown): string {
  return Array.isArray(values) && values.length ? values.join(", ") : "—";
}

/** Phrase lisible pour un événement du journal d'une tâche. */
export function describeTaskEvent(event: TaskEvent): { text: ReactNode; comment?: string } {
  const d = event.details ?? {};
  switch (event.type) {
    case "task.created":
      return { text: <>a créé la tâche{d.fromPlan ? " à partir du plan de travail" : ""}, affectée à {list(d.assignees)}</> };
    case "task.updated": {
      const changes = Array.isArray(d.changes) ? (d.changes as { field: string; from: string; to: string }[]) : [];
      return { text: <>a modifié {changes.map((c, i) => <span key={c.field}>{i ? ", " : ""}{c.field.toLowerCase()} ({c.from} → {c.to})</span>)}</> };
    }
    case "task.assignments_changed": {
      const parts = [];
      if (Array.isArray(d.added) && d.added.length) parts.push(`a affecté ${list(d.added)}`);
      if (Array.isArray(d.removed) && d.removed.length) parts.push(`a retiré ${list(d.removed)}`);
      return { text: parts.join(" et ") };
    }
    case "task.status_changed": {
      const action = d.action as TaskAction;
      const verb: Record<TaskAction, string> = {
        start: "a commencé la tâche",
        submit: "a soumis la tâche pour révision",
        withdraw: "a repris la tâche",
        approve: "a approuvé la clôture",
        refuse: "a refusé la clôture",
        block: "a bloqué la tâche",
        unblock: "a débloqué la tâche",
      };
      return {
        text: <>{verb[action] ?? taskActionLabels[action] ?? "a changé l’état"} : {String(d.fromLabel ?? "")} → {String(d.toLabel ?? "")}</>,
        comment: typeof d.comment === "string" ? d.comment : undefined,
      };
    }
    case "comment.added":
      return { text: "a commenté", comment: typeof d.excerpt === "string" ? d.excerpt : undefined };
    default:
      return { text: event.type };
  }
}
