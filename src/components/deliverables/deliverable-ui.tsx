import type { ReactNode } from "react";
import type { DeliverableEvent } from "@/server/deliverables/deliverable-store";
import { type DeliverableStatus, deliverableStatusLabels, type ReviewDecision, reviewOutcomeLabels } from "@/server/domain/deliverable-rules";

export function DeliverableStatusChip({ status }: { status: DeliverableStatus }) {
  return <span className={`deliverable-status-chip deliverable-status-${status}`}>{deliverableStatusLabels[status]}</span>;
}

export function ReviewDecisionChip({ decision }: { decision: ReviewDecision }) {
  return <span className={`deliverable-decision deliverable-decision-${decision}`}>{reviewOutcomeLabels[decision]}</span>;
}

function list(values: unknown): string {
  return Array.isArray(values) && values.length ? values.join(", ") : "—";
}

/** Phrase lisible pour un événement du journal d'un livrable. */
export function describeDeliverableEvent(event: DeliverableEvent): { text: ReactNode; comment?: string } {
  const d = event.details ?? {};
  switch (event.type) {
    case "deliverable.created":
      return { text: <>a créé le livrable, confié à {list(d.assignees)}, lié à {list(d.requirements)}</> };
    case "deliverable.updated": {
      const changes = Array.isArray(d.changes) ? (d.changes as { field: string; from: string; to: string }[]) : [];
      return { text: <>a modifié {changes.map((c, i) => <span key={c.field}>{i ? ", " : ""}{c.field.toLowerCase()} ({c.from} → {c.to})</span>)}</> };
    }
    case "deliverable.assignments_changed": {
      const parts = [];
      if (Array.isArray(d.added) && d.added.length) parts.push(`a confié le livrable à ${list(d.added)}`);
      if (Array.isArray(d.removed) && d.removed.length) parts.push(`a retiré ${list(d.removed)}`);
      return { text: parts.join(" et ") };
    }
    case "deliverable.submitted":
      return {
        text: (
          <>
            a soumis la version {String(d.version)} : « {String(d.title ?? "")} »
            {Array.isArray(d.files) && d.files.length ? <>, avec {d.files.length > 1 ? `${d.files.length} fichiers` : "1 fichier"} ({list(d.files)})</> : null}
          </>
        ),
      };
    case "review.recorded": {
      const decision = d.decision as ReviewDecision;
      return { text: <>a rendu sa décision sur la version {String(d.version)} : <strong>{reviewOutcomeLabels[decision] ?? String(decision)}</strong></>, comment: typeof d.comment === "string" ? d.comment : undefined };
    }
    case "deliverable.reopened":
      return { text: <>a rouvert le livrable rejeté</>, comment: typeof d.comment === "string" ? d.comment : undefined };
    case "comment.added":
      return { text: "a commenté", comment: typeof d.excerpt === "string" ? d.excerpt : undefined };
    default:
      return { text: event.type };
  }
}
