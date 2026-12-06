import Link from "next/link";
import { DataToCollect, PhaseHero, PmNote, PmSection, SectionNav } from "@/components/management/management-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { executionPhase as phase, type Origin, originLabels, raciLabels } from "@/entities/management/model/phase-execution";
import { advisor, projectMembers } from "@/entities/project/model/team";

const sections = [
  { id: "cadre", label: "Cadre" },
  { id: "lancement", label: "Lancement" },
  { id: "roles", label: "Rôles" },
  { id: "rythme", label: "Rythme" },
  { id: "indicateurs", label: "Indicateurs" },
  { id: "calendrier", label: "Calendrier et marge" },
  { id: "risques", label: "Risques" },
  { id: "changements", label: "Changements" },
  { id: "qualite", label: "Qualité" },
  { id: "communication", label: "Communication" },
  { id: "outils", label: "Outils" },
  { id: "a-decider", label: "À décider" },
];

function OriginBadge({ origin }: { origin: Origin }) {
  return <span className={`pm-badge pm-origin-${origin}`}>{originLabels[origin]}</span>;
}

export default function ExecutionPhasePage() {
  return (
    <ProjectShell currentPage="Gestion de projet">
      <section className="pm-page">
        <PhaseHero description={phase.lead} document="phase-4" number={4} question="Le travail avance-t-il comme prévu ?" title="Exécution et suivi." />

        <SectionNav items={sections} label="Sections de la phase 4" />

        <PmSection id="cadre" kicker="01 · CADRE" lead={phase.scope.text} title="Ce que l’on suit, et ce qui est déjà fixé">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Élément</th><th>Ce qui est fixé</th><th>Source</th></tr></thead>
              <tbody>{phase.scope.rows.map((row) => <tr key={row.item}><th scope="row">{row.item}</th><td>{row.fixed}</td><td className="pm-muted">{row.source}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.scope.note}</PmNote>
        </PmSection>

        <PmSection id="lancement" kicker="02 · LANCEMENT" lead={phase.launch.lead} title="Lancer l’exécution en S1">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Action</th><th>Qui</th><th>Origine</th></tr></thead>
              <tbody>{phase.launch.rows.map((row) => <tr key={row.action}><td>{row.action}</td><td className="pm-nowrap">{row.who}</td><td><OriginBadge origin={row.origin} /></td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.launch.note} <Link href="/equipe">Ouvrir la page Équipe →</Link></PmNote>
        </PmSection>

        <PmSection id="roles" kicker="03 · ORGANISATION" lead={phase.roles.lead} title="Organisation et rôles">
          <div className="pm-two-col pm-two-col-wide">
            <div className="pm-table-wrap">
              <table className="pm-table pm-raci">
                <caption>Qui fait quoi dans le suivi</caption>
                <thead><tr><th>Activité</th>{phase.roles.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                <tbody>
                  {phase.roles.raci.map((row) => (
                    <tr key={row.activity}>
                      <th scope="row">{row.activity}</th>
                      {row.cells.map((cell, index) => <td key={phase.roles.columns[index]}>{cell ? <span className={`pm-raci-cell pm-raci-${cell}`}>{raciLabels[cell]}</span> : <span className="pm-muted">—</span>}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pm-team-list">
              <p className="pm-subtitle">Domaines pendant l’exécution</p>
              {projectMembers.map((member) => (
                <article key={member.role}><span>{member.role}</span><div><strong>{member.name}</strong><p>{member.domain}</p></div></article>
              ))}
              <article><span>{advisor.initials}</span><div><strong>{advisor.name}</strong><p>Encadreur · approbation des livrables aux rencontres S5, S9, S13 et S18</p></div></article>
            </div>
          </div>
          <PmNote>{phase.roles.note}</PmNote>
        </PmSection>

        <PmSection id="rythme" kicker="04 · RYTHME DE SUIVI" lead={phase.rhythm.lead} title="La semaine, la rencontre, le chapitre">
          <ol aria-label="Rencontres avec l’encadreur de S1 à S24" className="pm-roadmap pm-roadmap-6">
            {phase.rhythm.timeline.map((step) => (
              <li className={step.next ? undefined : "is-final"} key={step.week}>
                <div className="pm-roadmap-phase">
                  <span>{step.week}</span>
                  <strong>{step.title}</strong>
                  <ul>{step.items.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                {step.next ? <div className="pm-roadmap-gate"><i aria-hidden="true" />{step.next}</div> : null}
              </li>
            ))}
          </ol>

          <div className="pm-two-col">
            <div>
              <p className="pm-subtitle">Réunion interne hebdomadaire</p>
              <ol className="pm-success-list">{phase.rhythm.weekly.map((item) => <li key={item}><p>{item}</p></li>)}</ol>
              <PmNote>{phase.rhythm.weeklyNote}</PmNote>
            </div>
            <div>
              <p className="pm-subtitle">Relecture croisée</p>
              <p className="pm-lead">{phase.rhythm.review}</p>
            </div>
          </div>

          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Rencontres avec l’encadreur</caption>
              <thead><tr><th>Rencontre</th><th>Objet (plan de travail)</th><th>À soumettre avant</th><th>Exigences</th></tr></thead>
              <tbody>
                {phase.rhythm.meetings.map((row) => (
                  <tr key={row.number}>
                    <th scope="row">{row.number}<span className="pm-tag">{row.week}</span></th>
                    <td>{row.object}</td>
                    <td>{row.submit}</td>
                    <td className="pm-nowrap">{row.requirements.map((ref) => <Link className="pm-req-link" href="/exigences" key={ref}>{ref}</Link>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.rhythm.meetingsNote} <Link href="/revues">Voir les revues prévues →</Link></PmNote>
        </PmSection>

        <PmSection id="indicateurs" kicker="05 · INDICATEURS" lead={phase.indicators.lead} title="Indicateurs et tableau de bord">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Indicateur</th><th>Calcul</th><th>Seuil d’alerte proposé</th><th>Regardé par</th></tr></thead>
              <tbody>
                {phase.indicators.rows.map((row) => (
                  <tr className={row.main ? "is-main" : undefined} key={row.name}>
                    <th scope="row">{row.name}{row.main ? <span className="pm-tag pm-tag-acteur">Seule mesure d’avancement</span> : null}</th>
                    <td>{row.formula}</td>
                    <td className="pm-muted">{row.alert}</td>
                    <td className="pm-muted">{row.audience}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.indicators.note}</PmNote>
        </PmSection>

        <PmSection id="calendrier" kicker="06 · CALENDRIER" lead={phase.schedule.lead} title="Calendrier et marge">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Situation</th><th>Règle</th><th>Origine</th></tr></thead>
              <tbody>{phase.schedule.rows.map((row) => <tr key={row.situation}><th scope="row">{row.situation}</th><td>{row.rule}</td><td><OriginBadge origin={row.origin} /></td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>Le détail semaine par semaine reste dans la <Link href="/planification">planification</Link>.</PmNote>
        </PmSection>

        <PmSection id="risques" kicker="07 · RISQUES DE L’ÉTUDE" lead={phase.risks.lead} title="Registre des risques de l’étude">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Réf.</th><th>Risque</th><th>Signal à surveiller</th><th>Réponse</th><th>Suivi par</th></tr></thead>
              <tbody>
                {phase.risks.rows.map((row) => (
                  <tr key={row.ref}>
                    <th scope="row">{row.ref}<OriginBadge origin={row.origin} /></th>
                    <td>{row.risk}</td>
                    <td className="pm-muted">{row.signal}</td>
                    <td>{row.response}</td>
                    <td className="pm-nowrap">{row.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="changements" kicker="08 · CHANGEMENTS" lead={phase.changes.lead} title="Qui décide d’un changement">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Type de changement</th><th>Qui décide</th><th>Trace</th></tr></thead>
              <tbody>{phase.changes.rows.map((row) => <tr key={row.change}><th scope="row">{row.change}</th><td>{row.who}</td><td className="pm-muted">{row.trace}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.changes.note}</PmNote>
        </PmSection>

        <PmSection id="qualite" kicker="09 · QUALITÉ" lead={phase.quality.lead} title="Qualité des livrables">
          <div className="pm-two-col">
            <div>
              <p className="pm-subtitle">Avant de soumettre un livrable</p>
              <ul className="pm-checklist">{phase.quality.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <p className="pm-subtitle">Cycle d’un livrable</p>
              <ol className="pm-cycle">
                {phase.quality.cycle.map((step) => <li key={step.step}><strong>{step.step}</strong><p>{step.detail}</p></li>)}
              </ol>
            </div>
          </div>
          <PmNote>{phase.quality.openQuestions}</PmNote>
        </PmSection>

        <PmSection id="communication" kicker="10 · COMMUNICATION" lead={phase.communication.lead} title="Plan de communication">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Avec qui</th><th>Quoi</th><th>Comment</th><th>Quand</th><th>Par qui</th></tr></thead>
              <tbody>
                {phase.communication.rows.map((row) => (
                  <tr key={row.with}><th scope="row">{row.with}</th><td>{row.what}</td><td className="pm-muted">{row.how}</td><td className="pm-nowrap">{row.when}</td><td>{row.by}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="outils" kicker="11 · OUTILS" lead={phase.tools.lead} title="Outils de suivi à construire">
          <div className="pm-card-grid">
            {phase.tools.slices.map((slice, index) => (
              <article className="pm-card" key={slice.name}>
                <span className="pm-card-index">TRANCHE {index + 1}</span>
                <strong>{slice.name}</strong>
                <p>{slice.content}</p>
                <p className="pm-muted">Indicateurs : {slice.enables}</p>
              </article>
            ))}
          </div>
          <PmNote>{phase.exit}</PmNote>
        </PmSection>

        <PmSection id="a-decider" kicker="12 · À DÉCIDER" lead="Points à trancher en réunion de lancement, avant que le suivi démarre." title="À décider en réunion de lancement">
          <DataToCollect items={phase.toDecide} />
          <PmNote>Les seuils, ordres du jour, binômes et risques RE5 à RE9 sont des propositions de l’équipe d’étude, pas des données officielles. Version texte : <code>docs/13-phase-4-execution-et-suivi.md</code>.</PmNote>
        </PmSection>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
