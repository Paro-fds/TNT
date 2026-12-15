import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteDocumentAction } from "@/app/documents/actions";
import { CommentThread } from "@/components/comments/comment-thread";
import { DocumentDeleteButton } from "@/components/documents/document-form";
import { DocumentCategoryChip, describeDocumentEvent, FileTypeBadge } from "@/components/documents/document-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { formatDateTime, TaskAvatars } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getDocumentDetail } from "@/server/documents/document-store";
import { canManageDocument } from "@/server/domain/document-rules";
import { formatBytes, opensInBrowser } from "@/server/domain/file-rules";

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const detail = await getDocumentDetail(getDb(), member.projectId, id);
  if (!detail) notFound();
  const manager = canManageDocument({ memberId: member.memberId, role: member.role }, { authorId: detail.author.id });
  const inline = opensInBrowser(detail.contentType);

  return (
    <ProjectShell currentPage="Documents">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href="/documents">← Documents</Link>

        <article className="task-panel">
          <header className="task-detail-header">
            <div>
              <p className="section-kicker">DOCUMENT</p>
              <h1 className="task-detail-title">{detail.title}</h1>
              <div className="task-detail-tags"><DocumentCategoryChip category={detail.category} /></div>
            </div>
            {manager ? (
              <div className="task-detail-admin">
                <Link className="task-secondary-button" href={`/documents/${detail.id}/modifier`}>Modifier</Link>
                <DocumentDeleteButton action={deleteDocumentAction.bind(null, detail.id)} title={detail.title} />
              </div>
            ) : null}
          </header>

          <ul aria-label="Fichier du document" className="deliverable-files document-file">
            <li>
              <a href={`/documents/${detail.id}/fichier`} rel="noopener noreferrer" target={inline ? "_blank" : undefined}>
                <FileTypeBadge contentType={detail.contentType} />
                <span className="deliverable-file-name">{detail.fileName}</span>
                <span className="deliverable-file-size">{formatBytes(detail.sizeBytes)}</span>
                <span className="document-file-action">{inline ? "Ouvrir ↗" : "Télécharger ↓"}</span>
              </a>
            </li>
          </ul>

          <dl className="task-facts">
            <div><dt>Déposé par</dt><dd><TaskAvatars emptyLabel="—" people={[detail.author]} /><span className="task-names">{detail.author.name}</span></dd></div>
            <div><dt>Date de dépôt</dt><dd>{formatDateTime(detail.createdAt)}</dd></div>
            <div><dt>Exigences concernées</dt><dd>{detail.requirements.length ? detail.requirements.map((r) => <Link className="task-req-tag" href={`/documents?exigence=${r.ref}`} key={r.id} title={r.title}>{r.ref}</Link>) : "—"}</dd></div>
          </dl>

          {detail.description ? <div className="task-description"><p className="pm-subtitle">Description</p><p>{detail.description}</p></div> : null}
          {manager ? null : <p className="task-muted task-hint">Seuls l’auteur et le responsable du projet modifient ou suppriment ce document.</p>}
        </article>

        <CommentThread projectId={member.projectId} target={{ kind: "document", id: detail.id }} />

        <section aria-labelledby="historique" className="task-panel">
          <h2 className="task-section-title" id="historique">Historique</h2>
          <ol className="task-history">
            {detail.events.map((event) => {
              const { text, comment } = describeDocumentEvent(event);
              return (
                <li key={event.id}>
                  <time dateTime={event.createdAt.toISOString()}>{formatDateTime(event.createdAt)}</time>
                  <p><strong>{event.actorName}</strong> {text}</p>
                  {comment ? <blockquote>{comment}</blockquote> : null}
                </li>
              );
            })}
          </ol>
        </section>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
