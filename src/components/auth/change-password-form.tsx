"use client";

import { useActionState } from "react";
import { changePassword, type PasswordFormState } from "@/app/changer-mot-de-passe/actions";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<PasswordFormState, FormData>(changePassword, {});
  return (
    <form action={action} className="auth-form">
      <label className="auth-field">
        <span>Mot de passe actuel (temporaire)</span>
        <input autoComplete="current-password" name="currentPassword" required type="password" />
      </label>
      <label className="auth-field">
        <span>Nouveau mot de passe</span>
        <input autoComplete="new-password" minLength={10} name="newPassword" required type="password" />
        <small>Au moins 10 caractères.</small>
      </label>
      <label className="auth-field">
        <span>Confirmer le nouveau mot de passe</span>
        <input autoComplete="new-password" minLength={10} name="confirmation" required type="password" />
      </label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="auth-submit" disabled={pending} type="submit">{pending ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
    </form>
  );
}
