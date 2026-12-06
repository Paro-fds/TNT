"use client";

import { useActionState, useState } from "react";
import type { TaskStatusState } from "@/app/taches/actions";
import { actionsRequiringComment, type TaskAction, taskActionLabels } from "@/server/domain/task-rules";

const commentLabels: Partial<Record<TaskAction, string>> = {
  refuse: "Commentaire pour la personne affectée (obligatoire)",
  block: "Motif du blocage (obligatoire)",
  unblock: "Motif du déblocage (obligatoire)",
};

type Props = {
  action: (state: TaskStatusState, formData: FormData) => Promise<TaskStatusState>;
  available: TaskAction[];
};

/** Boutons des actions permises ; celles qui exigent un texte ouvrent d'abord un champ. */
export function TaskStatusControls({ action, available }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [selected, setSelected] = useState<{ action: TaskAction; done: number } | null>(null);
  // Après une action réussie (`done` change), le champ de commentaire se referme.
  const open = selected && selected.done === (state.done ?? 0) ? selected.action : null;

  if (!available.length) return null;

  return (
    <div className="task-status-controls">
      <div className="task-status-buttons">
        {available.map((name) =>
          actionsRequiringComment.has(name) ? (
            <button
              aria-expanded={open === name}
              className={`task-action-button task-action-${name}`}
              disabled={pending}
              key={name}
              onClick={() => setSelected(open === name ? null : { action: name, done: state.done ?? 0 })}
              type="button"
            >
              {taskActionLabels[name]}
            </button>
          ) : (
            <form action={formAction} key={name}>
              <input name="action" type="hidden" value={name} />
              <button className={`task-action-button task-action-${name}`} disabled={pending} type="submit">{taskActionLabels[name]}</button>
            </form>
          ),
        )}
      </div>

      {open ? (
        <form action={formAction} className="task-comment-form" key={open}>
          <input name="action" type="hidden" value={open} />
          <label className="auth-field">
            <span>{commentLabels[open]}</span>
            <textarea autoFocus maxLength={2000} name="comment" required rows={3} />
          </label>
          <div className="task-form-actions">
            <button className="task-secondary-button" onClick={() => setSelected(null)} type="button">Annuler</button>
            <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Enregistrement…" : taskActionLabels[open]}</button>
          </div>
        </form>
      ) : null}

      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </div>
  );
}
