import { PageFooter, ProjectShell } from "@/components/project-shell";
import { finalizationWeeks, milestoneWeeks, projectWeeks } from "@/entities/planning/model/plan";
import { formatRequirementRefs } from "@/entities/requirements/model/requirements";

export default function PlanningPage() {
  return (
    <ProjectShell currentPage="Planification">
      <section className="planning-page">
        <div className="planning-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />LE PARCOURS DU PROJET</p>
            <h1>Une étape à la fois.<br/><span>Jusqu’à la TNT.</span></h1>
            <p className="welcome-description">Le calendrier source, les responsabilités de chacun et les livrables, conservés dans l’ordre prévu par le groupe.</p>
          </div>
          <div className="planning-heading-art" aria-hidden="true"><span className="planning-art-wave wave-one"/><span className="planning-art-wave wave-two"/><span className="planning-art-core"><i/></span><span className="planning-art-node node-one"/><span className="planning-art-node node-two"/><span className="planning-art-node node-three"/></div>
        </div>

        <div className="planning-stats">
          <article><strong>18</strong><span>semaines de travail</span></article>
          <article><strong>06</strong><span>semaines de finalisation</span></article>
          <article><strong>{String(milestoneWeeks.length).padStart(2, "0")}</strong><span>validations avec l’encadreur</span></article>
          <p>Semaines relatives · aucune date calendaire définie</p>
        </div>

        <div className="planning-section-heading">
          <div><p className="section-kicker">S1 — S18</p><h2>Calendrier et responsabilités</h2></div>
          <span className="planning-source-badge"><span/>Plan de travail du groupe</span>
        </div>

        <div className="planning-week-list">
          {projectWeeks.map((week) => (
            <details className="planning-week" key={week.number} open={week.number === 1}>
              <summary className="planning-week-summary">
                <span className="planning-week-number">S{week.number}</span>
                <span className="planning-week-main"><strong>{week.title}</strong><small>{formatRequirementRefs(week.requirements)}</small></span>
                <span className="planning-week-deliverable"><small>LIVRABLE PRINCIPAL</small><strong>{week.deliverable}</strong></span>
                <span className="planning-expand" aria-hidden="true">+</span>
              </summary>
              <div className="planning-week-details">
                {week.milestone && <div className="planning-milestone"><span className="milestone-status-dot"/><div><small>RENCONTRE AVEC L’ENCADREUR</small><strong>{week.milestone}</strong></div></div>}
                <div className="planning-member-grid">
                  {week.tasks.map((member) => (
                    <article className="planning-member-task" key={member.role}>
                      <span className={`role-badge role-${member.role.toLowerCase()}`}>{member.role}</span>
                      <div><strong>{member.name}</strong><small>{member.domain}</small><p>{member.task}</p></div>
                    </article>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </div>

        <section className="finalization-section">
          <div className="planning-section-heading">
            <div><p className="section-kicker">S19 — S24</p><h2>Marge et finalisation</h2></div>
            <span className="finalization-note">La seule partie ajustée en cas de retard</span>
          </div>
          <div className="finalization-grid">
            {finalizationWeeks.map((week) => (
              <article className="finalization-card" key={week.weeks}>
                <span>{week.weeks}</span><h3>{week.title}</h3><p>{week.detail}</p>
              </article>
            ))}
          </div>
          <p className="planning-footnote">Le groupe communiquera la date de démarrage. D’ici là, le calendrier reste exprimé en semaines relatives.</p>
        </section>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
