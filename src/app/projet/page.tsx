import Link from "next/link";
import { WordDownloadLink } from "@/components/management/management-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { projectStatement } from "@/entities/management/model/statement";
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

        <section aria-labelledby="enonce-title" className="pm-statement" id="enonce">
          <header>
            <div>
              <p className="section-kicker">ÉNONCÉ OFFICIEL</p>
              <h2 id="enonce-title">{projectStatement.subject}</h2>
              <p>{projectStatement.issuer} · {projectStatement.program}</p>
            </div>
            <dl>
              <div><dt>Encadrement</dt><dd>{projectStatement.coordinator}</dd></div>
              <div><dt>Délai</dt><dd>{projectStatement.deadline}</dd></div>
              <div><dt>Document</dt><dd><WordDownloadLink document="enonce" label="Énoncé en Word" /></dd></div>
            </dl>
          </header>
          <div className="pm-statement-body">
            <div>
              <p className="pm-subtitle">Contexte et problématique</p>
              <ul className="pm-bullets">{projectStatement.context.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="pm-statement-problem">{projectStatement.problem}</p>
            </div>
            <div>
              <p className="pm-subtitle">Cahier des charges</p>
              <ol className="pm-spec-list">
                {projectStatement.specification.map((item) => <li key={item.ref}><Link href="/exigences">{item.ref}</Link><p>{item.text}</p></li>)}
              </ol>
            </div>
          </div>
          <p className="pm-note">{projectStatement.deadlineNote} La conduite du projet est détaillée dans <Link href="/gestion-projet">Gestion de projet</Link>.</p>
        </section>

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
