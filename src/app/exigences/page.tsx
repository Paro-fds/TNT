import { RequirementsIllustration } from "@/components/illustrations";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { projectRequirements } from "@/entities/requirements/model/requirements";

export default function RequirementsPage() {
  return (
    <ProjectShell currentPage="Exigences">
      <section className="requirements-page">
        <div className="requirements-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />LE CADRE DU PROJET</p>
            <h1>Neuf exigences.<br/><span>Une solution globale.</span></h1>
            <p className="welcome-description">Les résultats attendus de l’assignation, reliés aux semaines de travail et aux livrables du plan source.</p>
          </div>
          <div className="requirements-heading-art"><RequirementsIllustration /></div>
        </div>

        <div className="requirements-summary">
          <span className="requirements-summary-icon"><RequirementsIllustration /></span>
          <div><strong>De l’inventaire à la transition numérique</strong><p>Les exigences couvrent les dimensions techniques, économiques et réglementaires du projet.</p></div>
          <span className="requirements-summary-count">E1 — E9</span>
        </div>

        <div className="requirements-grid">
          {projectRequirements.map((requirement, index) => (
            <article className="requirement-card" key={requirement.ref}>
              <div className="requirement-card-top"><span className="requirement-ref">{requirement.ref}</span><span className="requirement-index">EXIGENCE {String(index + 1).padStart(2, "0")}</span></div>
              <h2>{requirement.title}</h2>
              <p className="requirement-description">{requirement.description}</p>
              <div className="requirement-weeks"><span>SEMAINES</span><div>{requirement.weeks.map((week) => <span key={week}>{week}</span>)}</div></div>
              {requirement.relatedWeeks && <p className="requirement-related-weeks">Travail connexe au calendrier : {requirement.relatedWeeks.join(", ")}</p>}
              <div className="requirement-deliverable"><span className="deliverable-mark"/><div><small>LIVRABLE PRINCIPAL</small><strong>{requirement.deliverable}</strong></div></div>
            </article>
          ))}
        </div>

        <p className="requirements-source-note">Références et calendrier repris du plan de travail du projet de sortie. Aucun état d’avancement n’est déduit tant que sa règle de calcul n’est pas validée.</p>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
