"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { TaskFormState } from "@/app/taches/actions";
import { taskPriorities, taskPriorityLabels, type TaskPriority } from "@/server/domain/task-rules";

export type TaskFormValues = {
  title: string;
  description: string;
  weekNumber: number | null;
  dueWeek: number | null;
  priority: TaskPriority;
  estimatedHours: string;
  assigneeIds: string[];
  plannedResponsibilityId: string | null;
};

type Props = {
  action: (state: TaskFormState, formData: FormData) => Promise<TaskFormState>;
  values: TaskFormValues;
  weeks: { number: number; title: string }[];
  members: { id: string; name: string; initials: string; planRef: string | null }[];
  submitLabel: string;
  cancelHref: string;
};

export function TaskForm({ action, values, weeks, members, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="task-form">
      {values.plannedResponsibilityId ? <input name="plannedResponsibilityId" type="hidden" value={values.plannedResponsibilityId} /> : null}

      <label className="auth-field task-form-wide">
        <span>Titre</span>
        <input defaultValue={values.title} maxLength={200} name="title" required />
      </label>

      <label className="auth-field task-form-wide">
        <span>Description <small>facultative</small></span>
        <textarea defaultValue={values.description} maxLength={4000} name="description" rows={4} />
      </label>

      <label className="auth-field">
        <span>Semaine</span>
        <select defaultValue={values.weekNumber ?? ""} name="weekNumber" required>
          <option disabled value="">Choisir une semaine</option>
          {weeks.map((week) => <option key={week.number} value={week.number}>S{week.number} · {week.title}</option>)}
        </select>
      </label>

      <label className="auth-field">
        <span>Échéance <small>facultative</small></span>
        <select defaultValue={values.dueWeek ?? ""} name="dueWeek">
          <option value="">Aucune</option>
          {weeks.map((week) => <option key={week.number} value={week.number}>Fin de S{week.number}</option>)}
        </select>
      </label>

      <label className="auth-field">
        <span>Priorité</span>
        <select defaultValue={values.priority} name="priority">
          {taskPriorities.map((priority) => <option key={priority} value={priority}>{taskPriorityLabels[priority]}</option>)}
        </select>
      </label>

      <label className="auth-field">
        <span>Durée estimée <small>en heures, facultative</small></span>
        <input defaultValue={values.estimatedHours} inputMode="decimal" name="estimatedHours" placeholder="Par exemple 6" />
      </label>

      <fieldset className="task-form-wide task-assignee-field">
        <legend>Personnes affectées</legend>
        {members.length ? (
          <div className="task-assignee-options">
            {members.map((member) => (
              <label key={member.id}>
                <input defaultChecked={values.assigneeIds.includes(member.id)} name="assigneeIds" type="checkbox" value={member.id} />
                <span className="task-avatar">{member.initials}</span>
                <span>{member.name}{member.planRef ? <small> · {member.planRef}</small> : null}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="task-muted">Aucun membre n’a encore de compte. Créez les comptes depuis la page Équipe pour pouvoir affecter la tâche.</p>
        )}
      </fieldset>

      {state.error ? <p className="form-error task-form-wide" role="alert">{state.error}</p> : null}

      <div className="task-form-actions task-form-wide">
        <Link className="task-secondary-button" href={cancelHref}>Annuler</Link>
        <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Enregistrement…" : submitLabel}</button>
      </div>
    </form>
  );
}
