"use client";

import { useActionState } from "react";
import { signIn, type AuthFormState } from "@/app/connexion/actions";

export function SignInForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signIn, {});
  return (
    <form action={action} className="auth-form">
      <label className="auth-field">
        <span>Adresse électronique</span>
        <input autoComplete="email" defaultValue={state.email} name="email" required type="email" />
      </label>
      <label className="auth-field">
        <span>Mot de passe</span>
        <input autoComplete="current-password" name="password" required type="password" />
      </label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="auth-submit" disabled={pending} type="submit">{pending ? "Connexion…" : "Se connecter"}</button>
      <p className="auth-hint">Les comptes sont créés par le responsable du projet ; il n’y a pas d’inscription libre. Mot de passe oublié ? Demandez au responsable de le réinitialiser.</p>
    </form>
  );
}
