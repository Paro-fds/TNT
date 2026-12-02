import { PageFooter, ProjectShell } from "@/components/project-shell";
import { projectWeeks } from "@/entities/planning/model/plan";

const plannedReviews = projectWeeks.flatMap((week) =>
  week.milestone
    ? [{ week: week.number, subject: week.milestone, deliverable: week.deliverable }]
    : [],
).map((review, index) => ({ ...review, number: index + 1 }));

export default function ReviewsPage() {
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
                <h2>{review.subject}</h2>
                <div className="review-deliverable"><span className="deliverable-mark"/><div><small>RÉSULTAT À PRÉSENTER</small><strong>{review.deliverable}</strong></div></div>
              </div>
              <div className="review-card-state"><span/><small>Prévue au plan</small></div>
            </article>
          ))}
        </div>

        <div className="reviews-note"><strong>La revue des soumissions viendra ensuite.</strong><p>Cette page présente les rendez-vous du calendrier. Les observations, demandes de correction, décisions d’approbation et historiques de soumission seront ajoutés avec le workflow des livrables.</p></div>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
