"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { DocumentFormState } from "@/app/documents/actions";
import { FilePicker } from "@/components/file-picker";
import { type DocumentCategory, documentCategories, documentCategoryHelp, documentCategoryLabels } from "@/server/domain/document-rules";

export type DocumentFormValues = { title: string; description: string; category: DocumentCategory | ""; requirementIds: string[] };

type Props = {
  action: (state: DocumentFormState, formData: FormData) => Promise<DocumentFormState>;
  values: DocumentFormValues;
  requirements: { id: string; ref: string; title: string }[];
  /** Dépôt : le fichier est demandé ; modification : il ne change pas. */
  withFile: boolean;
  submitLabel: string;
  cancelHref: string;
};

export function DocumentForm({ action, values, requirements, withFile, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [uploading, setUploading] = useState(false);
  const [ready, setReady] = useState(0);
  const missingFile = withFile && ready === 0;

  return (
    <form action={formAction} className="task-form">
      {withFile ? (
        <div className="task-form-wide">
          <FilePicker
            label="Fichier"
            maxFiles={1}
            note="Pour une nouvelle version, déposez un nouveau document."
            onBusyChange={setUploading}
            onReadyChange={setReady}
            required
            target={{ kind: "document" }}
          />
        </div>
      ) : null}

      <label className="auth-field task-form-wide">
        <span>Titre</span>
        <input defaultValue={values.title} maxLength={200} name="title" placeholder="Par exemple : relevé des émetteurs de Boutilliers" required />
      </label>

      <label className="auth-field task-form-wide">
        <span>Description <small>facultative</small></span>
        <textarea defaultValue={values.description} maxLength={4000} name="description" placeholder="Contenu, source, date des données…" rows={3} />
      </label>

      <fieldset className="task-form-wide task-choice-field">
        <legend>Catégorie</legend>
        <div className="document-category-options">
          {documentCategories.map((category) => (
            <label key={category}>
              <input defaultChecked={values.category === category} name="category" required type="radio" value={category} />
              <span><strong>{documentCategoryLabels[category]}</strong><small>{documentCategoryHelp[category]}</small></span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="task-form-wide task-choice-field">
        <legend>Exigences concernées <small>facultatif · pour retrouver le document ; sans effet sur la satisfaction des exigences</small></legend>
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
        <button className="task-primary-button" disabled={pending || uploading || missingFile} type="submit">
          {pending ? "Enregistrement…" : uploading ? "Fichier en cours d’envoi…" : missingFile ? "Choisissez d’abord le fichier" : submitLabel}
        </button>
      </div>
    </form>
  );
}

export function DocumentDeleteButton({ action, title }: { action: (state: DocumentFormState, formData: FormData) => Promise<DocumentFormState>; title: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer le document « ${title} » ? Le fichier et ses commentaires seront effacés ; la suppression restera inscrite au journal.`)) event.preventDefault();
      }}
    >
      <button className="task-danger-button" disabled={pending} type="submit">{pending ? "Suppression…" : "Supprimer"}</button>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </form>
  );
}
