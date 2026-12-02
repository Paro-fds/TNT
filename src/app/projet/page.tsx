import { PageFooter, ProjectShell } from "@/components/project-shell";
import { projectOverview } from "@/entities/project/model/overview";

export default function ProjectPage() {
  return (
    <ProjectShell currentPage="Fiche projet">
      <section className="project-page">
        <div className="project-profile-hero">
          <div className="profile-hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" />FICHE DE RÉFÉRENCE</p>
            <h1>Le projet<br/><span>en un regard.</span></h1>
            <p className="welcome-description">Le cadre et la méthode validés dans le plan de travail du groupe.</p>
          </div>
          <div aria-hidden="true" className="profile-hero-mark"><span className="profile-signal signal-a"/><span className="profile-signal signal-b"/><span className="profile-signal signal-c"/><i/></div>
        </div>

        <article className="project-title-panel">
          <span className="project-title-label">TITRE DU PROJET</span>
          <h2>{projectOverview.title}</h2>
          <p>{projectOverview.summary}</p>
        </article>

        <section aria-label="Repères du projet" className="project-fact-grid">
          <article><span>ZONE D’ÉTUDE</span><strong>{projectOverview.zone}</strong></article>
          <article><span>TRANSITION</span><strong>{projectOverview.currentStandard} <i>→</i> {projectOverview.targetStandard}</strong></article>
          <article><span>ÉCHELLE DU RECENSEMENT</span><strong>{projectOverview.stationEstimate}</strong></article>
          <article><span>CALENDRIER</span><strong>{projectOverview.duration}</strong><small>{projectOverview.officialDeadline}</small></article>
        </section>

        <div className="project-detail-grid">
          <section className="project-detail-panel method-panel">
            <p className="section-kicker">DÉMARCHE DE L’ÉTUDE</p>
            <h2>Une migration progressive et justifiée.</h2>
            <ol>{projectOverview.method.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}</ol>
          </section>
          <section className="project-detail-panel partners-panel">
            <p className="section-kicker">RELATIONS INSTITUTIONNELLES</p>
            <h2>Les partenaires du projet.</h2>
            <div className="partner-list">{projectOverview.partners.map((partner) => <article key={partner.name}><span>{partner.name.slice(0, 1)}</span><div><strong>{partner.name}</strong><p>{partner.role}</p></div></article>)}</div>
            <p className="project-legal-note">Le cadre institutionnel cité dans les documents sources sera confirmé avant d’être présenté comme une référence juridique validée.</p>
          </section>
        </div>

        <section className="project-risks-section">
          <div className="planning-section-heading"><div><p className="section-kicker">PRÉPARATION</p><h2>Risques identifiés et réponses prévues</h2></div><span className="section-hint">Repris du plan de travail</span></div>
          <div className="project-risk-grid">{projectOverview.risks.map((risk) => <article key={risk.title}><span className="risk-mark">!</span><div><strong>{risk.title}</strong><p>{risk.response}</p></div></article>)}</div>
        </section>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
