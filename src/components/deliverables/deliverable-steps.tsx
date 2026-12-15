"use client";

import { useActionState, useState } from "react";
import type { DeliverableFormState, DeliverableStepState } from "@/app/livrables/actions";
import { FilePicker } from "@/components/file-picker";
import { type ReviewDecision, reviewDecisionLabels, reviewDecisions } from "@/server/domain/deliverable-rules";

type StepAction = (state: DeliverableStepState, formData: FormData) => Promise<DeliverableStepState>;

/** Soumettre une nouvelle version : titre, commentaire, lien externe et fichiers joints facultatifs. */
export function SubmissionForm({ action, deliverableId, filesEnabled, nextVersion }: { action: StepAction; deliverableId: string; filesEnabled: boolean; nextVersion: number }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  if (!open) {
    return <button className="task-primary-button" onClick={() => setOpen(true)} type="button">Soumettre la version {nextVersion}</button>;
  }
  return (
    <form action={formAction} className="task-comment-form deliverable-step-form">
      <p className="pm-subtitle">Version {nextVersion}</p>
      <label className="auth-field">
        <span>Titre de la version</span>
        <input autoFocus maxLength={200} name="title" placeholder="Par exemple : inventaire complet des stations" required />
      </label>
      <label className="auth-field">
        <span>Commentaire pour l’encadreur</span>
        <textarea maxLength={4000} name="comment" required rows={4} />
      </label>
      <label className="auth-field">
        <span>Lien vers le document <small>facultatif</small></span>
        <input inputMode="url" maxLength={500} name="externalUrl" placeholder="https://…" type="url" />
      </label>
      {filesEnabled ? <FilePicker onBusyChange={setUploading} target={{ kind: "deliverable", deliverableId }} /> : null}
      <div className="task-form-actions">
        <button className="task-secondary-button" onClick={() => setOpen(false)} type="button">Annuler</button>
        <button className="task-primary-button" disabled={pending || uploading} type="submit">{pending ? "Envoi…" : uploading ? "Fichiers en cours d’envoi…" : "Soumettre"}</button>
      </div>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}

const decisionHelp: Record<ReviewDecision, string> = {
  approuve: "L’approbation est définitive : plus aucune version ne pourra être soumise.",
  corrections_demandees: "Le livrable revient « En cours » ; le groupe soumettra une nouvelle version.",
  rejete: "Le livrable reste rejeté tant que le responsable du projet ne le rouvre pas.",
};

/** Décision de l'encadreur sur la version en attente ; commentaire obligatoire. */
export function ReviewForm({ action, version }: { action: StepAction; version: number }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [decision, setDecision] = useState<ReviewDecision | null>(null);
  return (
    <div className="task-status-controls">
      <div className="task-status-buttons">
        {reviewDecisions.map((name) => (
          <button
            aria-expanded={decision === name}
            className={`task-action-button deliverable-review-${name}`}
            disabled={pending}
            key={name}
            onClick={() => setDecision(decision === name ? null : name)}
            type="button"
          >
            {reviewDecisionLabels[name]}
          </button>
        ))}
      </div>
      {decision ? (
        <form action={formAction} className="task-comment-form" key={decision}>
          <input name="decision" type="hidden" value={decision} />
          <p className="task-muted deliverable-step-help">{decisionHelp[decision]}</p>
          <label className="auth-field">
            <span>Commentaire de revue sur la version {version} (obligatoire)</span>
            <textarea autoFocus maxLength={4000} name="comment" required rows={4} />
          </label>
          <div className="task-form-actions">
            <button className="task-secondary-button" onClick={() => setDecision(null)} type="button">Annuler</button>
            <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Enregistrement…" : reviewDecisionLabels[decision]}</button>
          </div>
        </form>
      ) : null}
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </div>
  );
}

/** Réouverture d'un livrable rejeté par le responsable, avec un motif. */
export function ReopenForm({ action }: { action: StepAction }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [open, setOpen] = useState(false);
  if (!open) return <button className="task-action-button" onClick={() => setOpen(true)} type="button">Rouvrir le livrable</button>;
  return (
    <form action={formAction} className="task-comment-form">
      <label className="auth-field">
        <span>Motif de la réouverture (obligatoire)</span>
        <textarea autoFocus maxLength={2000} name="comment" required rows={3} />
      </label>
      <div className="task-form-actions">
        <button className="task-secondary-button" onClick={() => setOpen(false)} type="button">Annuler</button>
        <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Enregistrement…" : "Rouvrir"}</button>
      </div>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}

export function DeliverableDeleteButton({ action, title }: { action: (state: DeliverableFormState, formData: FormData) => Promise<DeliverableFormState>; title: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer le livrable « ${title} » ? Cela n’est possible que tant qu’aucune version n’a été soumise.`)) event.preventDefault();
      }}
    >
      <button className="task-danger-button" disabled={pending} type="submit">{pending ? "Suppression…" : "Supprimer"}</button>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}
