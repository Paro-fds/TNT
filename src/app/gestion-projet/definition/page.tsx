import Link from "next/link";
import { DataToCollect, Matrix2x2, PhaseHero, PmNote, PmSection, SectionNav } from "@/components/management/management-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import {
  definitionPhase as phase,
  objectiveTypeLabels,
  type ObjectiveType,
  riskZones,
  type RiskZone,
  stakeholderQuadrants,
  type StakeholderQuadrant,
} from "@/entities/management/model/phase-definition";
import { projectStatement } from "@/entities/management/model/statement";

const sections = [
  { id: "contexte", label: "Contexte" },
  { id: "parties-prenantes", label: "Parties prenantes" },
  { id: "objectifs", label: "Objectifs" },
  { id: "standards", label: "Standards" },
  { id: "wbs", label: "WBS" },
  { id: "dictionnaire", label: "Dictionnaire" },
  { id: "budget", label: "Budget" },
  { id: "dependances", label: "Dépendances" },
  { id: "contraintes", label: "Contraintes et succès" },
  { id: "risques", label: "Risques" },
  { id: "donnees", label: "Données" },
];

const quadrantOrder: StakeholderQuadrant[] = ["satisfaire", "gerer", "surveiller", "informer"];
const riskOrder: RiskZone[] = ["surveiller", "agir", "suivre", "reduire"];
const objectiveTypes: ObjectiveType[] = ["strategique", "operationnel", "financier"];
const lotTitle = (code: string) => phase.wbs.lots.find((lot) => lot.code === code)?.title ?? code;

export default function DefinitionPhasePage() {
  return (
    <ProjectShell currentPage="Gestion de projet">
      <section className="pm-page">
        <PhaseHero description={phase.lead} document="phase-2" number={2} question="Que livrer, avec qui, sous quelles contraintes ?" title="Définition du projet." />

        <SectionNav items={sections} label="Sections de la phase 2" />

        <PmSection id="contexte" kicker="01 · CONTEXTE D’EXÉCUTION" lead={phase.context.lead} title="Dans quel cadre le projet s’exécute">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Dimension</th><th>Situation</th><th>Source</th></tr></thead>
              <tbody>{phase.context.rows.map((row) => <tr key={row.dimension}><th scope="row">{row.dimension}</th><td>{row.situation}</td><td className="pm-muted">{row.source}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.context.note}</PmNote>
        </PmSection>

        <PmSection id="parties-prenantes" kicker="02 · ACTEURS" lead={phase.stakeholders.lead} title="Acteurs et parties prenantes">
          <div className="pm-two-col pm-two-col-wide">
            <div className="pm-table-wrap">
              <table className="pm-table">
                <thead><tr><th>Acteur</th><th>Rôle dans la migration</th><th>Attente principale</th></tr></thead>
                <tbody>
                  {phase.stakeholders.rows.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}<span className={`pm-tag pm-tag-${row.kind}`}>{row.kind === "acteur" ? "Acteur" : "Partie prenante"}</span></th>
                      <td>{row.role}</td>
                      <td className="pm-muted">{row.expectation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Matrix2x2
              cells={quadrantOrder.map((key) => ({
                title: stakeholderQuadrants[key].title,
                items: phase.stakeholders.rows.filter((row) => row.quadrant === key).map((row) => row.name),
                highlight: key === "gerer",
              }))}
              columnLabels={["Intérêt faible", "Intérêt élevé"]}
              label="Matrice pouvoir et intérêt des parties prenantes"
              rowLabels={["Pouvoir élevé", "Pouvoir faible"]}
            />
          </div>
          <PmNote>{phase.stakeholders.note}</PmNote>
        </PmSection>

        <PmSection id="objectifs" kicker="03 · OBJECTIFS" lead={phase.objectives.lead} title="Objectifs à atteindre">
          <div className="pm-objective-columns">
            {objectiveTypes.map((type) => (
              <div key={type}>
                <p className="pm-subtitle">{objectiveTypeLabels[type]}</p>
                {phase.objectives.rows.filter((row) => row.type === type).map((row) => (
                  <article className="pm-objective" key={row.ref}>
                    <header><span>{row.ref}</span><strong>{row.objective}</strong></header>
                    <dl>
                      <div><dt>Indicateur</dt><dd>{row.indicator}</dd></div>
                      <div><dt>Cible</dt><dd>{row.target}</dd></div>
                    </dl>
                    <footer>{row.requirements.map((ref) => <Link href="/exigences" key={ref}>{ref}</Link>)}</footer>
                  </article>
                ))}
              </div>
            ))}
          </div>
          <PmNote>{phase.objectives.academic}</PmNote>
        </PmSection>

        <PmSection id="standards" kicker="04 · STANDARDS" lead={phase.standards.lead} title="Standards et exigences">
          <div className="pm-two-col">
            <div>
              <p className="pm-subtitle">Cahier des charges de l’énoncé</p>
              <ol className="pm-spec-list">
                {projectStatement.specification.map((item) => <li key={item.ref}><Link href="/exigences">{item.ref}</Link><p>{item.text}</p></li>)}
              </ol>
            </div>
            <div className="pm-table-wrap">
              <table className="pm-table">
                <caption>Standards exigés</caption>
                <thead><tr><th>Standard</th><th>Ce qu’il impose</th><th>État</th></tr></thead>
                <tbody>
                  {phase.standards.rows.map((row) => (
                    <tr key={row.standard}><th scope="row">{row.standard}<span className="pm-tag">{row.family}</span></th><td>{row.imposes}</td><td className="pm-muted">{row.state}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <PmNote>{phase.standards.note}</PmNote>
        </PmSection>

        <PmSection id="wbs" kicker="05 · DÉCOUPAGE" lead={phase.wbs.lead} title="WBS : structure de découpage du travail">
          <div className="pm-wbs">
            <div className="pm-wbs-root">Migration TNT, Port-au-Prince</div>
            <div className="pm-wbs-lots">
              {phase.wbs.lots.map((lot) => (
                <article className={`pm-wbs-lot${lot.scope === "pfe" ? " is-pfe" : ""}`} key={lot.code}>
                  <header><span>{lot.code}</span><strong>{lot.title}</strong>{lot.scope === "pfe" ? <em>Périmètre du PFE</em> : null}</header>
                  <ul>
                    {lot.packages.map((pkg) => (
                      <li key={pkg.code}><a href={`#lot-${pkg.code}`}><span>{pkg.code}</span>{pkg.title}</a>{pkg.requirement ? <b>{pkg.requirement}</b> : null}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
          <PmNote>{phase.wbs.rules} Chaque lot de travail renvoie à sa fiche dans le dictionnaire.</PmNote>
        </PmSection>

        <PmSection id="dictionnaire" kicker="06 · DICTIONNAIRE WBS" lead={phase.wbs.dictionaryNote} title="Délais, matériel et profils par lot de travail">
          {phase.wbs.lots.map((lot) => (
            <div className="pm-table-wrap pm-dictionary" key={lot.code}>
              <table className="pm-table">
                <caption>Lot {lot.code} · {lot.title}</caption>
                <thead><tr><th>Code</th><th>Livrable</th><th>Exécutant</th><th>Délai</th><th>Matériel</th><th>Profils</th></tr></thead>
                <tbody>
                  {lot.packages.map((pkg) => (
                    <tr id={`lot-${pkg.code}`} key={pkg.code}>
                      <th scope="row">{pkg.code}</th>
                      <td><strong>{pkg.title}</strong><br/>{pkg.deliverable}</td>
                      <td>{pkg.executor}</td>
                      <td className="pm-nowrap">{pkg.timing}</td>
                      <td className="pm-muted">{pkg.equipment}</td>
                      <td className="pm-muted">{pkg.profiles}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </PmSection>

        <PmSection id="budget" kicker="07 · BUDGET" lead={phase.budget.lead} title="Répartition de l’enveloppe budgétaire">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Lot</th><th>Payeur pressenti</th><th>Nature</th><th>Ce qui fait varier le coût</th><th>Montant</th></tr></thead>
              <tbody>
                {phase.budget.rows.map((row) => (
                  <tr key={row.lot}><th scope="row">{row.lot}. {lotTitle(row.lot)}</th><td>{row.payer}</td><td>{row.nature}</td><td>{row.driver}</td><td className="pm-muted">{row.amount}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pm-formula pm-formula-wide" role="math" aria-label="Coût total : somme des coûts des six lots">
            C<sub>total</sub> = C<sub>1</sub> + C<sub>2</sub>
            <span className="pm-formula-term">+ N<sub>sites</sub>·C<sub>site</sub> + N<sub>ém</sub>·C<sub>ém</sub> + N<sub>mux</sub>·C<sub>tête</sub><small>lot 3</small></span>
            <span className="pm-formula-term">+ Σ<sub>chaînes</sub> (C<sub>studio</sub> + C<sub>STL</sub>)<small>lot 4</small></span>
            <span className="pm-formula-term">+ N<sub>foyers</sub> (P<sub>déc</sub> + C<sub>distrib</sub>)<small>lot 5</small></span>
            <span className="pm-formula-term">+ D<sub>simulcast</sub>·C<sub>double</sub><small>lot 6</small></span>
          </div>
          <ul className="pm-bullets">{phase.budget.levers.map((lever) => <li key={lever}>{lever}</li>)}</ul>
        </PmSection>

        <PmSection id="dependances" kicker="08 · ÉTUDE D’IMPACT" lead={phase.dependencies.lead} title="Dépendances et chemin critique">
          <div className="pm-two-col">
            <ol aria-label="Chemin critique" className="pm-critical-path">
              {phase.dependencies.criticalPath.map((code) => (
                <li className={code === "6.3" ? "is-deadline" : undefined} key={code}>
                  <span>{code}</span>
                  <strong>{phase.dependencies.criticalLabels[code]}</strong>
                  {code === "6.3" ? <em>au plus tard le 30 sept. 2027</em> : null}
                </li>
              ))}
            </ol>
            <div>
              <p className="pm-subtitle">Ce qui alimente le chemin critique</p>
              <ul className="pm-feeders">
                {phase.dependencies.feeders.map((feeder) => (
                  <li className={`pm-feeder-${feeder.kind}`} key={feeder.from}>
                    <div><strong>{feeder.from}</strong><span>{feeder.kind === "bloque" ? "doit être fini avant" : "éclaire la décision"} <b>{feeder.into}</b></span></div>
                    <p>{feeder.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Dépendances externes</caption>
              <thead><tr><th>Dépendance</th><th>Lots touchés</th><th>Impact si elle manque</th><th>Parade à étudier</th></tr></thead>
              <tbody>
                {phase.dependencies.external.map((row) => (
                  <tr key={row.dependency}><th scope="row">{row.dependency}</th><td className="pm-muted">{row.packages}</td><td>{row.impact}</td><td>{row.mitigation}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.dependencies.note}</PmNote>
        </PmSection>

        <PmSection id="contraintes" kicker="09 · CADRE DE RÉUSSITE" lead="Sept contraintes encadrent la réalisation ; cinq critères diront si la migration a réussi." title="Contraintes et critères de succès">
          <div className="pm-two-col">
            <div className="pm-table-wrap">
              <table className="pm-table">
                <caption>Contraintes de réalisation</caption>
                <thead><tr><th>Type</th><th>Contrainte</th><th>Conséquence pour le plan</th></tr></thead>
                <tbody>
                  {phase.constraints.map((row) => (
                    <tr key={row.type}><th scope="row">{row.type}</th><td>{row.constraint}</td><td className="pm-muted">{row.consequence}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <p className="pm-subtitle">La migration sera réussie si</p>
              <ol className="pm-success-list">
                {phase.successCriteria.map((criterion) => <li key={criterion.text}><p>{criterion.text}</p><span>{criterion.objectives}</span></li>)}
              </ol>
              <PmNote>{phase.studySuccess}</PmNote>
            </div>
          </div>
        </PmSection>

        <PmSection id="risques" kicker="10 · RISQUES" lead={phase.risks.lead} title="Risques potentiels">
          <div className="pm-two-col pm-two-col-wide">
            <div className="pm-table-wrap">
              <table className="pm-table">
                <thead><tr><th>Réf.</th><th>Risque</th><th>Réponse proposée</th></tr></thead>
                <tbody>
                  {phase.risks.rows.map((row) => (
                    <tr className={row.zone === "agir" ? "is-priority" : undefined} key={row.ref}><th scope="row">{row.ref}</th><td>{row.risk}</td><td className="pm-muted">{row.response}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Matrix2x2
              cells={riskOrder.map((key) => ({
                title: riskZones[key].title,
                items: phase.risks.rows.filter((row) => row.zone === key).map((row) => `${row.ref} ${row.risk}`),
                highlight: key === "agir",
              }))}
              columnLabels={["Probabilité faible", "Probabilité élevée"]}
              label="Matrice probabilité et impact des risques"
              rowLabels={["Impact élevé", "Impact modéré"]}
            />
          </div>
          <PmNote>{phase.risks.note}</PmNote>
        </PmSection>

        <PmSection id="donnees" kicker="11 · SUITE" lead="Six données s’ajoutent aux huit de la phase 1 pour fixer les cibles et les montants laissés ouverts." title="Données à collecter">
          <DataToCollect items={phase.dataToCollect} />
          <PmNote>Sources : <Link href="/projet#enonce">énoncé du projet</Link>, plan de travail du PFE et pages citées en <Link href="/gestion-projet/demarrage#donnees">phase 1</Link>. Le WBS, le dictionnaire, les dépendances et les évaluations de risques sont des propositions de l’équipe d’étude.</PmNote>
        </PmSection>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
