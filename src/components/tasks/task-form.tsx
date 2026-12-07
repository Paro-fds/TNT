"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { TaskFormState } from "@/app/taches/actions";
import { taskPriorities, taskPriorityLabels, type TaskPriority, type TaskStatus, taskStatusLabels } from "@/server/domain/task-rules";

export type TaskFormValues = {
  title: string;
  description: string;
  weekNumber: number | null;
  dueWeek: number | null;
  priority: TaskPriority;
  estimatedHours: string;
  assigneeIds: string[];
  plannedResponsibilityId: string | null;
  activityId: string | null;
  requirementIds: string[];
  dependencyIds: string[];
};

type Props = {
  action: (state: TaskFormState, formData: FormData) => Promise<TaskFormState>;
  values: TaskFormValues;
  weeks: { number: number; title: string }[];
  members: { id: string; name: string; initials: string; planRef: string | null }[];
  activities: { id: string; weekNumber: number; title: string }[];
  requirements: { id: string; ref: string; title: string }[];
  taskOptions: { id: string; title: string; weekNumber: number; status: TaskStatus }[];
  submitLabel: string;
  cancelHref: string;
};

export function TaskForm({ action, values, weeks, members, activities, requirements, taskOptions, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [weekNumber, setWeekNumber] = useState<string>(values.weekNumber ? String(values.weekNumber) : "");
  const [activityId, setActivityId] = useState(values.activityId ?? "");
  const weekActivities = activities.filter((item) => String(item.weekNumber) === weekNumber);
  const dependencyWeeks = [...new Set(taskOptions.map((t) => t.weekNumber))];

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
        <select
          name="weekNumber"
          onChange={(event) => {
            setWeekNumber(event.target.value);
            setActivityId(""); // une activité appartient à une seule semaine
          }}
          required
          value={weekNumber}
        >
          <option disabled value="">Choisir une semaine</option>
          {weeks.map((week) => <option key={week.number} value={week.number}>S{week.number} · {week.title}</option>)}
        </select>
      </label>

      <label className="auth-field">
        <span>Activité <small>facultative, de la même semaine</small></span>
        <select disabled={!weekActivities.length} name="activityId" onChange={(event) => setActivityId(event.target.value)} value={activityId}>
          <option value="">{weekNumber ? (weekActivities.length ? "Aucune" : "Aucune activité cette semaine") : "Choisissez d’abord la semaine"}</option>
          {weekActivities.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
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

      <fieldset className="task-form-wide task-choice-field">
        <legend>Personnes affectées</legend>
        {members.length ? (
          <div className="task-choice-options">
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

      <fieldset className="task-form-wide task-choice-field">
        <legend>Exigences liées <small>traçabilité seulement : n’influence pas la satisfaction</small></legend>
        <div className="task-choice-options">
          {requirements.map((item) => (
            <label key={item.id} title={item.title}>
              <input defaultChecked={values.requirementIds.includes(item.id)} name="requirementIds" type="checkbox" value={item.id} />
              <span className="task-req-tag">{item.ref}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="task-form-wide task-choice-field">
        <legend>Dépend de <small>la tâche ne pourra commencer que lorsque celles-ci seront terminées</small></legend>
        {taskOptions.length ? (
          <div className="task-dependency-options">
            {dependencyWeeks.map((n) => (
              <div key={n}>
                <p>S{n}</p>
                {taskOptions.filter((t) => t.weekNumber === n).map((t) => (
                  <label key={t.id}>
                    <input defaultChecked={values.dependencyIds.includes(t.id)} name="dependencyIds" type="checkbox" value={t.id} />
                    <span>{t.title}</span>
                    <small className={`task-status-chip task-status-${t.status}`}>{taskStatusLabels[t.status]}</small>
                  </label>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="task-muted">Aucune autre tâche pour l’instant.</p>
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
