import { formatDateTime } from "@/components/tasks/task-ui";
import { type CommentTarget, listComments } from "@/server/comments/comment-store";
import { getDb } from "@/server/db";
import { addCommentAction } from "./actions";
import { CommentForm } from "./comment-form";

/** Fil de commentaires d'une tâche, d'un livrable, d'une rencontre ou d'un document. */
export async function CommentThread({ projectId, target }: { projectId: string; target: CommentTarget }) {
  const comments = await listComments(getDb(), projectId, target);
  return (
    <section aria-labelledby={`commentaires-${target.id}`} className="task-panel">
      <h2 className="task-section-title" id={`commentaires-${target.id}`}>Commentaires {comments.length ? <span className="comment-total">{comments.length}</span> : null}</h2>
      {comments.length ? (
        <ol className="comment-list">
          {comments.map((c) => (
            <li key={c.id}>
              <span aria-hidden="true" className="task-avatar">{c.authorInitials}</span>
              <div>
                <p className="comment-meta"><strong>{c.authorName}</strong> · <time dateTime={c.createdAt.toISOString()}>{formatDateTime(c.createdAt)}</time></p>
                <p className="comment-body">{c.body}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="task-muted comment-empty">Aucun commentaire pour l’instant.</p>
      )}
      <CommentForm action={addCommentAction.bind(null, { kind: target.kind, id: target.id })} />
    </section>
  );
}

export function CommentCount({ count }: { count: number | undefined }) {
  if (!count) return null;
  return (
    <span className="comment-count" title={`${count} commentaire${count > 1 ? "s" : ""}`}>
      <svg aria-hidden="true" fill="none" viewBox="0 0 16 16"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" /></svg>
      {count}
    </span>
  );
}
