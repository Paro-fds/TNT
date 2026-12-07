"use client";

import { useActionState } from "react";
import type { CommentFormState } from "./actions";

const MAX = 4000;

export function CommentForm({ action }: { action: (state: CommentFormState, formData: FormData) => Promise<CommentFormState> }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    // La clé change après chaque ajout réussi : le champ se vide.
    <form action={formAction} className="comment-form" key={state.done ?? 0}>
      <label className="auth-field">
        <span>Ajouter un commentaire <small>visible par tout le groupe et l’encadreur ; il ne pourra plus être modifié</small></span>
        <textarea maxLength={MAX} name="body" required rows={3} />
      </label>
      <div className="task-form-actions">
        <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Publication…" : "Publier"}</button>
      </div>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}
