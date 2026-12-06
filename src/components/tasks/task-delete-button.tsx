"use client";

import { useActionState } from "react";
import type { TaskFormState } from "@/app/taches/actions";

export function TaskDeleteButton({ action, title }: { action: (state: TaskFormState, formData: FormData) => Promise<TaskFormState>; title: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer la tâche « ${title} » ? Son historique restera dans le journal du projet.`)) event.preventDefault();
      }}
    >
      <button className="task-danger-button" disabled={pending} type="submit">{pending ? "Suppression…" : "Supprimer"}</button>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}
