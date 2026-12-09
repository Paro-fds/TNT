import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteDeliverableAction, reopenDeliverableAction, reviewDeliverableAction, submitDeliverableAction } from "@/app/livrables/actions";
import { DeliverableDeleteButton, ReopenForm, ReviewForm, SubmissionForm } from "@/components/deliverables/deliverable-steps";
import { DeliverableStatusChip, describeDeliverableEvent, ReviewDecisionChip } from "@/components/deliverables/deliverable-ui";
import { CommentThread } from "@/components/comments/comment-thread";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { formatDateTime, TaskAvatars } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getDeliverableDetail } from "@/server/deliverables/deliverable-store";
import { canManageDeliverables, canReopen, canReview, canSubmit } from "@/server/domain/deliverable-rules";
import { fileTypeLabel, formatBytes, opensInBrowser } from "@/server/domain/file-rules";
import { isStorageConfigured } from "@/server/files/blob-storage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const statusExplanation = {
  en_cours: "Le groupe prépare une version à soumettre à l’encadreur.",
  soumis: "Une version attend la décision de l’encadreur.",
  approuve: "Approuvé par l’encadreur. L’approbation est définitive.",
  rejete: "Rejeté par l’encadreur. Le responsable du projet peut le rouvrir avec un motif.",
} as const;

export default async function DeliverablePage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const detail = await getDeliverableDetail(getDb(), member.projectId, id);
  if (!detail) notFound();

  const actor = { memberId: member.memberId, role: member.role };
  const state = { status: detail.status, assigneeIds: detail.assignees.map((a) => a.id) };
  const manager = canManageDeliverables(member.role);
  const nextVersion = (detail.submissions[0]?.version ?? 0) + 1;
  const pending = detail.submissions.find((s) => !s.review);

  return (
    <ProjectShell currentPage="Livrables">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href="/livrables">← Livrables</Link>

        <article className="task-panel">
          <header className="task-detail-header">
            <div>
              <p className="section-kicker">{detail.dueWeek ? `ÉCHÉANCE : FIN DE S${detail.dueWeek}` : "LIVRABLE"}</p>
              <h1 className="task-detail-title">{detail.title}</h1>
              <div className="task-detail-tags"><DeliverableStatusChip status={detail.status} /></div>
            </div>
            {manager ? (
              <div className="task-detail-admin">
                <Link className="task-secondary-button" href={`/livrables/${detail.id}/modifier`}>Modifier</Link>
                {detail.submissions.length ? null : <DeliverableDeleteButton action={deleteDeliverableAction.bind(null, detail.id)} title={detail.title} />}
              </div>
            ) : null}
          </header>

          <p className={`task-alert deliverable-alert-${detail.status}`}>{statusExplanation[detail.status]}</p>

          <div className="deliverable-steps">
            {canSubmit(actor, state) ? <SubmissionForm action={submitDeliverableAction.bind(null, detail.id)} deliverableId={detail.id} filesEnabled={isStorageConfigured()} key={`submit-${detail.submissions.length}`} nextVersion={nextVersion} /> : null}
            {canReview(actor, state) && pending ? <ReviewForm action={reviewDeliverableAction.bind(null, detail.id)} key={`review-${pending.id}`} version={pending.version} /> : null}
            {canReopen(actor, state) ? <ReopenForm action={reopenDeliverableAction.bind(null, detail.id)} key={`reopen-${detail.events.length}`} /> : null}
            {detail.status === "en_cours" && member.role === "membre" && !canSubmit(actor, state) ? <p className="task-muted task-hint">Seuls les membres responsables de ce livrable et le responsable du projet le soumettent.</p> : null}
            {detail.status === "soumis" && member.role !== "encadreur" ? <p className="task-muted task-hint">En attente de la décision de l’encadreur.</p> : null}
          </div>

          <dl className="task-facts">
            <div><dt>Membres responsables</dt><dd><TaskAvatars emptyLabel="Non confié" people={detail.assignees} />{detail.assignees.length ? <span className="task-names">{detail.assignees.map((a) => a.name).join(", ")}</span> : null}</dd></div>
            <div><dt>Échéance</dt><dd>{detail.dueWeek ? `Fin de S${detail.dueWeek}` : "—"}</dd></div>
            <div><dt>Exigences couvertes</dt><dd>{detail.requirements.length ? detail.requirements.map((r) => <Link className="task-req-tag" href="/exigences" key={r.id} title={r.title}>{r.ref}</Link>) : "—"}</dd></div>
          </dl>

          {detail.description ? <div className="task-description"><p className="pm-subtitle">Description</p><p>{detail.description}</p></div> : null}
        </article>

        <section aria-labelledby="versions" className="task-panel">
          <h2 className="task-section-title" id="versions">Versions et revues</h2>
          {detail.submissions.length ? (
            <ol className="deliverable-versions">
              {detail.submissions.map((s) => (
                <li key={s.id}>
                  <header>
                    <span className="deliverable-version-number">V{s.version}</span>
                    <strong>{s.title}</strong>
                    {s.review ? <ReviewDecisionChip decision={s.review.decision} /> : <span className="deliverable-decision deliverable-decision-pending">En attente de revue</span>}
                  </header>
                  <p className="deliverable-version-meta">Soumise par {s.authorName}, le {formatDateTime(s.createdAt)}</p>
                  <p className="deliverable-version-comment">{s.comment}</p>
                  {s.files.length ? (
                    <ul aria-label={`Fichiers de la version ${s.version}`} className="deliverable-files">
                      {s.files.map((file) => (
                        <li key={file.id}>
                          <a
                            href={`/fichiers/${file.id}`}
                            rel="noopener noreferrer"
                            target={opensInBrowser(file.contentType) ? "_blank" : undefined}
                          >
                            <span className="deliverable-file-type">{fileTypeLabel(file.contentType)}</span>
                            <span className="deliverable-file-name">{file.name}</span>
                            <span className="deliverable-file-size">{formatBytes(file.sizeBytes)}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {s.externalUrl ? <a className="deliverable-version-link" href={s.externalUrl} rel="noopener noreferrer" target="_blank">Ouvrir le document ↗</a> : null}
                  {s.review ? (
                    <div className="deliverable-review-box">
                      <p className="deliverable-version-meta">Revue de {s.review.reviewerName}, le {formatDateTime(s.review.createdAt)}</p>
                      <p className="deliverable-version-comment">{s.review.comment}</p>
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="task-muted">Aucune version soumise pour l’instant.</p>
          )}
        </section>

        <CommentThread projectId={member.projectId} target={{ kind: "deliverable", id: detail.id }} />

        <section aria-labelledby="historique" className="task-panel">
          <h2 className="task-section-title" id="historique">Historique</h2>
          {detail.events.length ? (
            <ol className="task-history">
              {detail.events.map((event) => {
                const { text, comment } = describeDeliverableEvent(event);
                return (
                  <li key={event.id}>
                    <time dateTime={event.createdAt.toISOString()}>{formatDateTime(event.createdAt)}</time>
                    <p><strong>{event.actorName}</strong> {text}</p>
                    {comment ? <blockquote>{comment}</blockquote> : null}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="task-muted">Livrable initialisé à partir du plan de travail ; aucune action enregistrée depuis.</p>
          )}
        </section>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
