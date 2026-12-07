"use client";

import { useActionState, useState } from "react";
import type { ActivityState } from "@/app/taches/actions";

type FormAction = (state: ActivityState, formData: FormData) => Promise<ActivityState>;

export function CreateActivityForm({ action, weekNumber }: { action: FormAction; weekNumber: number }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="task-activity-form task-activity-create" key={state.done ?? 0}>
      <input name="weekNumber" type="hidden" value={weekNumber} />
      <input aria-label={`Nouvelle activité en S${weekNumber}`} maxLength={160} name="title" placeholder="Nouvelle activité" required />
      <button className="task-secondary-button" disabled={pending} type="submit">{pending ? "Ajout…" : "Ajouter"}</button>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}

export function ActivityItem({
  title,
  taskCount,
  renameAction,
  deleteAction,
}: {
  title: string;
  taskCount: number;
  renameAction: FormAction;
  deleteAction: (state: ActivityState) => Promise<ActivityState>;
}) {
  const [editing, setEditing] = useState(false);
  const [renameState, renameFormAction, renaming] = useActionState(async (previous: ActivityState, formData: FormData) => {
    const next = await renameAction(previous, formData);
    if (!next.error) setEditing(false);
    return next;
  }, {});
  const [deleteState, deleteFormAction, deleting] = useActionState(deleteAction, {});
  const tasksLabel = `${taskCount} ${taskCount > 1 ? "tâches" : "tâche"}`;

  return (
    <li>
      {editing ? (
        <form action={renameFormAction} className="task-activity-form">
          <input aria-label="Titre de l’activité" autoFocus defaultValue={title} maxLength={160} name="title" required />
          <button className="task-secondary-button" disabled={renaming} type="submit">{renaming ? "Enregistrement…" : "Enregistrer"}</button>
          <button className="task-link-button" onClick={() => setEditing(false)} type="button">Annuler</button>
        </form>
      ) : (
        <>
          <span className="task-activity-name">{title}</span>
          <span className="task-muted">{tasksLabel}</span>
          <button className="task-link-button" onClick={() => setEditing(true)} type="button">Renommer</button>
          <form
            action={deleteFormAction}
            onSubmit={(event) => {
              const detail = taskCount ? ` Ses ${tasksLabel} resteront, simplement détachées de l’activité.` : "";
              if (!window.confirm(`Supprimer l’activité « ${title} » ?${detail}`)) event.preventDefault();
            }}
          >
            <button className="task-link-button danger" disabled={deleting} type="submit">{deleting ? "Suppression…" : "Supprimer"}</button>
          </form>
        </>
      )}
      {renameState.error || deleteState.error ? <p className="form-error" role="alert">{renameState.error ?? deleteState.error}</p> : null}
    </li>
  );
}
