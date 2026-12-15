import type { ReactNode } from "react";
import type { DocumentEvent } from "@/server/documents/document-store";
import { type DocumentCategory, documentCategoryLabels } from "@/server/domain/document-rules";
import { fileTypeLabel } from "@/server/domain/file-rules";

export function DocumentCategoryChip({ category }: { category: DocumentCategory }) {
  return <span className={`document-category-chip document-category-${category}`}>{documentCategoryLabels[category]}</span>;
}

export function FileTypeBadge({ contentType }: { contentType: string }) {
  return <span className="deliverable-file-type">{fileTypeLabel(contentType)}</span>;
}

function list(values: unknown): string {
  return Array.isArray(values) && values.length ? values.join(", ") : "aucune";
}

/** Phrase lisible pour un événement du journal d'un document. */
export function describeDocumentEvent(event: DocumentEvent): { text: ReactNode; comment?: string } {
  const d = event.details ?? {};
  switch (event.type) {
    case "document.created":
      return { text: <>a déposé le fichier « {String(d.fileName ?? "")} » dans {String(d.category ?? "—")}, lié à {list(d.requirements)}</> };
    case "document.updated": {
      const changes = Array.isArray(d.changes) ? (d.changes as { field: string; from: string; to: string }[]) : [];
      return { text: <>a modifié {changes.map((c, i) => <span key={c.field}>{i ? ", " : ""}{c.field.toLowerCase()} ({c.from} → {c.to})</span>)}</> };
    }
    case "comment.added":
      return { text: "a commenté", comment: typeof d.excerpt === "string" ? d.excerpt : undefined };
    default:
      return { text: event.type };
  }
}
