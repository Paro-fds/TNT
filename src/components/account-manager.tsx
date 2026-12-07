"use client";

import { useActionState, useState } from "react";
import { createMemberAccount, type CreateAccountState, resetMemberPassword, type ResetPasswordState } from "@/app/equipe/actions";

export type AccountRow = { memberId: string; name: string; email: string; roleLabel: string; planRef: string | null; pending: boolean; resettable: boolean };
type PlanMember = { role: string; name: string; initials: string };

export function AccountManager({ accounts, planMembers }: { accounts: AccountRow[]; planMembers: PlanMember[] }) {
  const [state, action, pending] = useActionState<CreateAccountState, FormData>(createMemberAccount, {});
  const takenRefs = new Set(accounts.flatMap((row) => (row.planRef ? [row.planRef] : [])));

  return (
    <section className="account-manager" aria-labelledby="account-manager-title">
      <div className="planning-section-heading">
        <div><p className="section-kicker">RÉSERVÉ AU RESPONSABLE</p><h2 id="account-manager-title">Comptes du projet</h2></div>
        <span className="section-hint">{accounts.length} {accounts.length > 1 ? "comptes" : "compte"}</span>
      </div>

      <div className="account-list">
        {accounts.map((row) => (
          <article className="account-row" key={row.memberId}>
            <div><strong>{row.name}</strong><small>{row.email}</small></div>
            <span className="account-role">{row.roleLabel}{row.planRef ? ` · ${row.planRef}` : ""}</span>
            <span className={`account-status ${row.pending ? "account-status-pending" : ""}`}>{row.pending ? "Mot de passe temporaire" : "Actif"}</span>
            {row.resettable ? <PasswordReset row={row} /> : null}
          </article>
        ))}
      </div>

      {state.created && (
        <div className="account-created" role="status">
          <strong>Compte créé pour {state.created.name} ({state.created.email}).</strong>
          <p>Mot de passe temporaire, affiché une seule fois : <code>{state.created.temporaryPassword}</code></p>
          <p>Remettez-le en main propre. La personne devra le changer à sa première connexion.</p>
        </div>
      )}

      <AccountForm action={action} key={state.created?.email ?? "nouveau"} pending={pending} planMembers={planMembers} state={state} takenRefs={takenRefs} />
    </section>
  );
}

/** Réinitialisation en deux temps (demande puis confirmation) ; le mot de passe n'est affiché qu'une fois. */
function PasswordReset({ row }: { row: AccountRow }) {
  const [state, action, pending] = useActionState<ResetPasswordState, FormData>(resetMemberPassword.bind(null, row.memberId), {});
  const [confirming, setConfirming] = useState(false);

  if (state.temporaryPassword) {
    return (
      <div className="account-created account-reset-result" role="status">
        <strong>Mot de passe réinitialisé pour {row.name}.</strong>
        <p>Nouveau mot de passe temporaire, affiché une seule fois : <code>{state.temporaryPassword}</code></p>
        <p>Remettez-le en main propre. Toutes ses sessions ont été fermées ; il devra être changé à la prochaine connexion.</p>
      </div>
    );
  }

  if (!confirming) {
    return <button className="account-reset-button" onClick={() => setConfirming(true)} type="button">Réinitialiser le mot de passe</button>;
  }

  return (
    <form action={action} className="account-reset-confirm">
      <p>Un nouveau mot de passe temporaire remplacera l’actuel et {row.name} sera déconnecté·e de tous ses appareils.</p>
      <div>
        <button className="task-primary-button" disabled={pending} type="submit">{pending ? "Réinitialisation…" : "Confirmer"}</button>
        <button className="account-reset-button" disabled={pending} onClick={() => setConfirming(false)} type="button">Annuler</button>
      </div>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}

type AccountFormProps = {
  action: (formData: FormData) => void;
  pending: boolean;
  state: CreateAccountState;
  planMembers: PlanMember[];
  takenRefs: Set<string>;
};

/** Recréé après chaque compte créé (clé), ce qui vide les champs. */
function AccountForm({ action, pending, state, planMembers, takenRefs }: AccountFormProps) {
  const [role, setRole] = useState(state.values?.role ?? "membre");
  const [name, setName] = useState(state.values?.name ?? "");
  const [initials, setInitials] = useState(state.values?.initials ?? "");

  function choosePlanRef(ref: string) {
    const planMember = planMembers.find((item) => item.role === ref);
    if (planMember) {
      setName(planMember.name);
      setInitials(planMember.initials);
    }
  }

  return (
    <form action={action} className="account-form">
      <label className="auth-field">
        <span>Rôle</span>
        <select name="role" onChange={(event) => setRole(event.target.value)} value={role}>
          <option value="membre">Membre du groupe</option>
          <option value="encadreur">Encadreur</option>
        </select>
      </label>
      {role === "membre" && (
        <label className="auth-field">
          <span>Référence du plan</span>
          <select defaultValue={state.values?.planRef ?? ""} name="planRef" onChange={(event) => choosePlanRef(event.target.value)}>
            <option value="">Aucune</option>
            {planMembers.map((item) => (
              <option disabled={takenRefs.has(item.role)} key={item.role} value={item.role}>{item.role} · {item.name}{takenRefs.has(item.role) ? " (déjà créé)" : ""}</option>
            ))}
          </select>
        </label>
      )}
      <label className="auth-field">
        <span>Nom complet</span>
        <input name="name" onChange={(event) => setName(event.target.value)} required value={name} />
      </label>
      <label className="auth-field">
        <span>Initiales</span>
        <input maxLength={3} name="initials" onChange={(event) => setInitials(event.target.value)} required value={initials} />
      </label>
      <label className="auth-field account-email-field">
        <span>Adresse électronique</span>
        <input autoComplete="off" defaultValue={state.values?.email} name="email" required type="email" />
      </label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="auth-submit" disabled={pending} type="submit">{pending ? "Création…" : "Créer le compte"}</button>
    </form>
  );
}
