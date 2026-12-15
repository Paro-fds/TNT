"use client";

import { put } from "@vercel/blob/client";
import { useEffect, useRef, useState } from "react";
import {
  acceptAttribute,
  allowedTypesText,
  cleanDisplayName,
  contentTypeForName,
  formatBytes,
  MAX_FILE_BYTES,
  MAX_FILES_PER_SUBMISSION,
  type UploadTarget,
} from "@/server/domain/file-rules";

type Item = { key: string; name: string; size: number; progress: number; pathname?: string; error?: string };

type Props = {
  target: UploadTarget;
  onBusyChange: (busy: boolean) => void;
  /** Prévenu quand la liste des fichiers reçus change (nombre de fichiers prêts). */
  onReadyChange?: (ready: number) => void;
  maxFiles?: number;
  label?: string;
  required?: boolean;
  note?: string;
};

/**
 * Sélecteur de fichiers : chaque fichier choisi est envoyé aussitôt au stockage, après autorisation du serveur.
 * Le champ caché `files` transmet au formulaire les fichiers reçus (versions de livrables ou documents).
 */
export function FilePicker({ target, onBusyChange, onReadyChange, maxFiles = MAX_FILES_PER_SUBMISSION, label = "Fichiers", required = false, note = "Les fichiers joints ne pourront plus être retirés après la soumission." }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const busyCount = useRef(0);

  const patch = (key: string, change: Partial<Item>) => setItems((list) => list.map((item) => (item.key === key ? { ...item, ...change } : item)));
  const setBusy = (delta: number) => {
    busyCount.current += delta;
    onBusyChange(busyCount.current > 0);
  };

  async function send(file: File, key: string) {
    setBusy(1);
    try {
      const response = await fetch("/api/fichiers/televersement", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target: target.kind, deliverableId: target.kind === "deliverable" ? target.deliverableId : undefined, name: file.name, size: file.size }),
      });
      const grant = (await response.json().catch(() => ({}))) as { pathname?: string; contentType?: string; token?: string; error?: string };
      if (!response.ok || !grant.token || !grant.pathname || !grant.contentType) {
        patch(key, { error: grant.error ?? "Envoi refusé." });
        return;
      }
      const blob = await put(grant.pathname, file, {
        access: "private",
        token: grant.token,
        contentType: grant.contentType,
        onUploadProgress: ({ percentage }) => patch(key, { progress: Math.round(percentage) }),
      });
      patch(key, { pathname: blob.pathname, progress: 100 });
    } catch {
      patch(key, { error: "L’envoi a échoué. Vérifiez la connexion et réessayez." });
    } finally {
      setBusy(-1);
    }
  }

  function choose(files: FileList | null) {
    if (!files) return;
    const active = items.filter((item) => !item.error).length;
    const added: Item[] = [];
    for (const file of Array.from(files)) {
      const key = `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`;
      const name = cleanDisplayName(file.name);
      let error: string | undefined;
      if (active + added.filter((item) => !item.error).length >= maxFiles) error = maxFiles === 1 ? "Un seul fichier : retirez d’abord le précédent." : `Au plus ${maxFiles} fichiers par version.`;
      else if (!contentTypeForName(name)) error = `Type non accepté (${allowedTypesText}).`;
      else if (file.size === 0) error = "Le fichier est vide.";
      else if (file.size > MAX_FILE_BYTES) error = `Plus de ${formatBytes(MAX_FILE_BYTES)} : déposez-le ailleurs et joignez son lien.`;
      added.push({ key, name, size: file.size, progress: 0, error });
      if (!error) void send(file, key);
    }
    setItems((list) => [...list, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  }

  const received = items.filter((item) => item.pathname && !item.error).map((item) => ({ pathname: item.pathname, name: item.name }));
  const readyCount = received.length;
  const lastReady = useRef(0);
  useEffect(() => {
    if (lastReady.current === readyCount) return;
    lastReady.current = readyCount;
    onReadyChange?.(readyCount);
  }, [readyCount, onReadyChange]);
  const full = items.filter((item) => !item.error).length >= maxFiles;

  return (
    <div className="file-picker">
      <span className="file-picker-label">
        {label}{" "}
        <small>{required ? "obligatoire" : "facultatif"} · {maxFiles === 1 ? `un fichier, ${formatBytes(MAX_FILE_BYTES)} au plus` : `${maxFiles} au plus, ${formatBytes(MAX_FILE_BYTES)} chacun`}</small>
      </span>
      <input name="files" type="hidden" value={received.length ? JSON.stringify(received) : ""} />
      {full ? null : (
        <label className="file-picker-drop">
          <input accept={acceptAttribute} multiple={maxFiles > 1} onChange={(event) => choose(event.target.files)} ref={inputRef} type="file" />
          <span>{maxFiles === 1 ? "Choisir un fichier" : "Choisir des fichiers"}</span>
          <small>{allowedTypesText}.{note ? ` ${note}` : ""}</small>
        </label>
      )}
      {items.length ? (
        <ul className="file-picker-list">
          {items.map((item) => (
            <li className={item.error ? "is-error" : item.pathname ? "is-done" : undefined} key={item.key}>
              <span className="file-picker-name">{item.name}</span>
              <span className="file-picker-size">{formatBytes(item.size)}</span>
              <span className="file-picker-state" role={item.error ? "alert" : undefined}>
                {item.error ?? (item.pathname ? "Reçu" : `${item.progress} %`)}
              </span>
              {item.pathname || item.error ? (
                <button aria-label={`Retirer ${item.name}`} className="file-picker-remove" onClick={() => setItems((list) => list.filter((other) => other.key !== item.key))} type="button">
                  ×
                </button>
              ) : null}
              {!item.pathname && !item.error ? <progress max={100} value={item.progress} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
