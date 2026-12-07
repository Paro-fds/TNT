"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { DeliverableFormState } from "@/app/livrables/actions";

export type DeliverableFormValues = {
  title: string;
  description: string;
  dueWeek: number | null;
  assigneeIds: string[];
  requirementIds: string[];
};

type Props = {
  action: (state: DeliverableFormState, formData: FormData) => Promise<DeliverableFormState>;
  values: DeliverableFormValues;
  weeks: { number: number; title: string }[];
  members: { id: string; name: string; initials: string; planRef: string | null }[];
  requirements: { id: string; ref: string; title: string }[];
  submitLabel: string;
  cancelHref: string;
};

export function DeliverableForm({ action, values, weeks, members, requirements, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="task-form">
      <label className="auth-field task-form-wide">
        <span>Titre</span>
        <input defaultValue={values.title} maxLength={200} name="title" required />
      </label>

      <label className="auth-field task-form-wide">
        <span>Description <small>facultative</small></span>
        <textarea defaultValue={values.description} maxLength={4000} name="description" rows={4} />
      </label>

      <label className="auth-field">
        <span>Échéance <small>facultative</small></span>
        <select defaultValue={values.dueWeek ?? ""} name="dueWeek">
          <option value="">Aucune</option>
          {weeks.map((week) => <option key={week.number} value={week.number}>Fin de S{week.number} · {week.title}</option>)}
        </select>
      </label>

      <fieldset className="task-form-wide task-choice-field">
        <legend>Membres responsables</legend>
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
          <p className="task-muted">Aucun membre n’a encore de compte. Créez les comptes depuis la page Équipe pour confier le livrable.</p>
        )}
      </fieldset>

      <fieldset className="task-form-wide task-choice-field">
        <legend>Exigences couvertes <small>une exigence est satisfaite quand tous ses livrables liés sont approuvés</small></legend>
        <div className="task-choice-options">
          {requirements.map((item) => (
            <label key={item.id} title={item.title}>
              <input defaultChecked={values.requirementIds.includes(item.id)} name="requirementIds" type="checkbox" value={item.id} />
              <span className="task-req-tag">{item.ref}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.error ? <p className="form-error task-form-wide" role="alert">{state.error}</p> : null}

      <div className="task-form-actions task-form-wide">
        <Link className="task-secondary-button" href={cancelHref}>Annuler</Link>
        <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Enregistrement…" : submitLabel}</button>
      </div>
    </form>
  );
}
