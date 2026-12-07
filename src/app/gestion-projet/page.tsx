import Link from "next/link";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { managementPhases, phaseStatusLabels } from "@/entities/management/model/phases";

export default function ManagementPage() {
  return (
    <ProjectShell currentPage="Gestion de projet">
      <section className="pm-page">
        <div className="pm-hero">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />GESTION DE PROJET</p>
            <h1>Six phases,<br/><span>de l’idée au bilan.</span></h1>
            <p className="welcome-description">Le groupe conduit le projet selon les six phases classiques de la gestion de projet. Chaque phase rédigée a sa page ; la planification renvoie au plan S1–S24.</p>
          </div>
        </div>

        <ol className="pm-phase-track" aria-label="Les six phases du projet">
          {managementPhases.map((phase) => {
            const body = (
              <>
                <div className="pm-phase-top">
                  <span className="pm-phase-number">{phase.number}</span>
                  <span className={`pm-status pm-status-${phase.status}`}>{phaseStatusLabels[phase.status]}</span>
                </div>
                <h2>{phase.title}</h2>
                <p>{phase.question}</p>
                {phase.contents.length ? <ul>{phase.contents.map((item) => <li key={item}>{item}</li>)}</ul> : null}
                {phase.href ? <span className="pm-phase-open">Ouvrir <i>→</i></span> : null}
              </>
            );
            return (
              <li className={`pm-phase-card pm-phase-${phase.status}`} key={phase.slug}>
                {phase.href ? <Link href={phase.href}>{body}</Link> : <div>{body}</div>}
              </li>
            );
          })}
        </ol>

        <p className="pm-note">Les documents des phases sont des documents de travail : leurs propositions (WBS, matrices, évaluations de risques) ne sont pas des données officielles. Leur version texte est dans <code>docs/11</code> à <code>docs/15</code> ; la phase 6 est un cadre, rempli après la soutenance. L’énoncé officiel du projet est sur la <Link href="/projet#enonce">Fiche projet</Link>.</p>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
