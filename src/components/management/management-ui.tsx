import type { ReactNode } from "react";
import Link from "next/link";
import { type SourceKey, sources } from "@/entities/management/model/sources";
import { type WordDocumentKey, wordDownloadHref } from "@/server/documents/catalog";

/** Lien de téléchargement du document Word généré à partir de docs/ (route protégée). */
export function WordDownloadLink({ document, label = "Télécharger en Word" }: { document: WordDocumentKey; label?: string }) {
  return (
    <a className="pm-word-link" download href={wordDownloadHref(document)}>
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24"><g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"><path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v5h5M12 11v6m-2.5-2.5L12 17l2.5-2.5"/></g></svg>
      {label}
      <span>.docx</span>
    </a>
  );
}

/** Sommaire de page : ancres vers chaque section, collé en haut à l’écran. */
export function SectionNav({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="pm-section-nav">
      {items.map((item, index) => (
        <a href={`#${item.id}`} key={item.id}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export function PmSection({ id, kicker, title, lead, children }: { id: string; kicker: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="pm-section" id={id}>
      <header className="pm-section-header">
        <p className="section-kicker">{kicker}</p>
        <h2 id={`${id}-title`}>{title}</h2>
        {lead ? <p className="pm-lead">{lead}</p> : null}
      </header>
      {children}
    </section>
  );
}

export function SourceLinks({ keys }: { keys?: SourceKey[] }) {
  if (!keys?.length) return null;
  return (
    <span className="pm-sources">
      {keys.map((key) => (
        <a href={sources[key].url} key={key} title={sources[key].title} {...(sources[key].url.startsWith("http") ? { rel: "noreferrer", target: "_blank" } : {})}>
          {sources[key].label}
        </a>
      ))}
    </span>
  );
}

export function PmNote({ children }: { children: ReactNode }) {
  return <p className="pm-note">{children}</p>;
}

export function PhaseHero({ number, title, question, description, document }: { number: number; title: string; question: string; description: string; document?: WordDocumentKey }) {
  return (
    <div className="pm-hero">
      <div>
        <p className="eyebrow"><span className="eyebrow-line" />GESTION DE PROJET · PHASE {number} SUR 6</p>
        <h1>{title}<br/><span>{question}</span></h1>
        <p className="welcome-description">{description}</p>
      </div>
      <div className="pm-hero-actions">
        <Link className="pm-back-link" href="/gestion-projet">← Les six phases</Link>
        {document ? <WordDownloadLink document={document} /> : null}
      </div>
    </div>
  );
}

/** Matrice 2 × 2 : cellules dans l’ordre haut-gauche, haut-droite, bas-gauche, bas-droite. */
export function Matrix2x2({ label, rowLabels, columnLabels, cells }: {
  label: string;
  rowLabels: [string, string];
  columnLabels: [string, string];
  cells: { title: string; items: string[]; highlight?: boolean }[];
}) {
  return (
    <figure aria-label={label} className="pm-matrix">
      <div className="pm-matrix-grid">
        <span className="pm-matrix-row-label" style={{ gridRow: 1 }}>{rowLabels[0]}</span>
        <span className="pm-matrix-row-label" style={{ gridRow: 2 }}>{rowLabels[1]}</span>
        {cells.map((cell) => (
          <div className={`pm-matrix-cell${cell.highlight ? " is-highlight" : ""}`} key={cell.title}>
            <strong>{cell.title}</strong>
            <ul>{cell.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}
        <span className="pm-matrix-col-label" style={{ gridColumn: 2 }}>{columnLabels[0]}</span>
        <span className="pm-matrix-col-label" style={{ gridColumn: 3 }}>{columnLabels[1]}</span>
      </div>
    </figure>
  );
}

export function DataToCollect({ items }: { items: { item: string; owner: string }[] }) {
  return (
    <ol className="pm-collect-list">
      {items.map((entry) => (
        <li key={entry.item}>
          <span aria-hidden="true" />
          <p>{entry.item}</p>
          <strong>{entry.owner}</strong>
        </li>
      ))}
    </ol>
  );
}
