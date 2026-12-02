import { ProjectDeliverableBrowser } from "@/components/project-deliverable-browser";
import { PageFooter, ProjectShell } from "@/components/project-shell";

export default function DeliverablesPage() {
  return (
    <ProjectShell currentPage="Livrables">
      <section className="deliverables-page">
        <div className="deliverables-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />RÉSULTATS ATTENDUS</p>
            <h1>Rendre visible<br/><span>chaque résultat.</span></h1>
            <p className="welcome-description">Retrouvez les principaux livrables prévus au calendrier, du cadrage à la soutenance.</p>
          </div>
          <div aria-hidden="true" className="deliverables-heading-art"><span className="deliverables-art-page"><i/><i/><i/></span><span className="deliverables-art-wave"/><span className="deliverables-art-check">✓</span></div>
        </div>

        <div className="deliverables-summary">
          <div><strong>Un livrable attendu n’est pas encore une soumission.</strong><p>Les soumissions, observations et décisions de l’encadreur seront suivies dans une prochaine étape.</p></div>
          <span className="deliverables-summary-count">S1 — S24</span>
        </div>

        <ProjectDeliverableBrowser />
        <p className="deliverables-source-note">Liste reprise du plan de travail. Aucun état d’avancement, responsable de livrable ou fichier n’est présumé.</p>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
