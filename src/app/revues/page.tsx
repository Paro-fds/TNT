import Link from "next/link";
import { ReviewDecisionChip } from "@/components/deliverables/deliverable-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { formatDateTime } from "@/components/tasks/task-ui";
import { projectWeeks } from "@/entities/planning/model/plan";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { listReviewHistory, listReviewQueue } from "@/server/deliverables/deliverable-store";
import { CommentCount } from "@/components/comments/comment-thread";
import { countCommentsBy, listMilestones } from "@/server/comments/comment-store";

const plannedReviews = projectWeeks.flatMap((week) =>
  week.milestone
    ? [{ week: week.number, subject: week.milestone, deliverable: week.deliverable }]
    : [],
).map((review, index) => ({ ...review, number: index + 1 }));

export default async function ReviewsPage() {
  const member = await requireMember();
  const db = getDb();
  const [queue, history, milestones, commentCounts] = await Promise.all([
    listReviewQueue(db, member.projectId),
    listReviewHistory(db, member.projectId),
    listMilestones(db, member.projectId),
    countCommentsBy(db, member.projectId, "milestone"),
  ]);
  const milestoneIdOf = (week: number) => milestones.find((m) => m.weekNumber === week)?.id;
  const reviewer = member.role === "encadreur";

  return (
    <ProjectShell currentPage="Revues">
      <section className="reviews-page">
        <div className="reviews-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />ÉCHANGES AVEC L’ENCADREUR</p>
            <h1>Quatre points de contrôle.<br/><span>Un projet qui avance.</span></h1>
            <p className="welcome-description">Les rencontres prévues au calendrier pour présenter les résultats et valider les choix majeurs avec le professeur Joses Jean Baptiste.</p>
          </div>
          <div aria-hidden="true" className="reviews-heading-art"><span className="review-signal review-signal-one"/><span className="review-signal review-signal-two"/><span className="review-signal review-signal-three"/><span className="review-center"><i/></span><b className="review-node review-node-one"/><b className="review-node review-node-two"/></div>
        </div>

        <section aria-labelledby="a-examiner" className="task-panel review-queue">
          <h2 className="task-section-title" id="a-examiner">À examiner <span className="review-queue-count">{queue.length}</span></h2>
          {queue.length ? (
            <ul className="review-queue-list">
              {queue.map((item) => (
                <li key={item.id}>
                  <span className="deliverable-version-number">V{item.latest?.version ?? "?"}</span>
                  <span>
                    <Link className="task-register-title" href={`/livrables/${item.id}`}>{item.title}</Link>
                    {item.latest ? <span className="task-register-sub">« {item.latest.title} » — soumise par {item.latest.authorName}, le {formatDateTime(item.latest.createdAt)}{item.latest.files.length ? ` · ${item.latest.files.length > 1 ? `${item.latest.files.length} fichiers joints` : "1 fichier joint"}` : ""}</span> : null}
                  </span>
                  <Link className={reviewer ? "task-primary-button" : "task-secondary-button"} href={`/livrables/${item.id}`}>{reviewer ? "Examiner" : "Voir"}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="task-muted">Aucune version n’attend de revue.</p>
          )}
        </section>

        <section aria-labelledby="revues-rendues" className="task-panel">
          <h2 className="task-section-title" id="revues-rendues">Revues rendues</h2>
          {history.length ? (
            <ol className="task-history">
              {history.map((item) => (
                <li key={`${item.deliverableId}-${item.version}`}>
                  <time dateTime={item.createdAt.toISOString()}>{formatDateTime(item.createdAt)}</time>
                  <p><strong>{item.reviewerName}</strong> — <Link href={`/livrables/${item.deliverableId}`}>{item.deliverableTitle}</Link>, version {item.version} : <ReviewDecisionChip decision={item.decision} /></p>
                  <blockquote>{item.comment}</blockquote>
                </li>
              ))}
            </ol>
          ) : (
            <p className="task-muted">Aucune revue rendue pour l’instant.</p>
          )}
        </section>

        <h2 className="task-section-title reviews-calendar-title">Rencontres prévues au plan</h2>
        <div className="reviews-summary">
          <span className="reviews-summary-mark">{plannedReviews.length}</span>
          <div><strong>Rencontres de validation inscrites au plan</strong><p>Le calendrier indique la semaine et l’objet de chaque rencontre ; aucune date réelle n’est encore définie.</p></div>
          <span className="reviews-calendar-label">{plannedReviews.map((review) => `S${review.week}`).join(" · ")}</span>
        </div>

        <div className="reviews-list">
          {plannedReviews.map((review) => (
            <article className="review-card" key={review.number}>
              <div className="review-timeline-marker"><span>{review.number}</span></div>
              <div className="review-card-content">
                <div className="review-card-top"><span className="review-number-label">RENCONTRE N°{review.number}</span><span className="review-week-label">S{review.week}</span></div>
                <h2><Link className="review-card-link" href={`/revues/rencontres/${review.number}`}>{review.subject}</Link></h2>
                <div className="review-deliverable"><span className="deliverable-mark"/><div><small>RÉSULTAT À PRÉSENTER</small><strong>{review.deliverable}</strong></div></div>
              </div>
              <div className="review-card-state"><span/><small>Prévue au plan</small><CommentCount count={commentCounts.get(milestoneIdOf(review.week) ?? "")} /></div>
            </article>
          ))}
        </div>

        <div className="reviews-note"><strong>Rencontres et revues de livrables sont distinctes.</strong><p>Les quatre rencontres ci-dessus sont celles du calendrier, sans date réelle. Les décisions de l’encadreur portent sur les versions soumises des livrables, en haut de page.</p></div>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
