import Link from "next/link";
import { DataToCollect, PhaseHero, PmNote, PmSection, SectionNav } from "@/components/management/management-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { evaluationPhase as phase } from "@/entities/management/model/phase-evaluation";
import { projectRequirements } from "@/entities/requirements/model/requirements";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { listRequirementProgress } from "@/server/deliverables/deliverable-store";

const sections = [
  { id: "cadre", label: "Cadre" },
  { id: "deroulement", label: "Déroulement" },
  { id: "axes", label: "Axes" },
  { id: "exigences", label: "Exigences" },
  { id: "indicateurs", label: "Indicateurs" },
  { id: "risques", label: "Risques" },
  { id: "retour", label: "Retour d’expérience" },
  { id: "cloture", label: "Clôture" },
];

const stateLabels = { done: "Satisfaite", active: "En cours", pending: "À démarrer" } as const;

/** « S3–S6 » pour des semaines consécutives, sinon « S2, S6 ». */
function formatWeeks(weeks: string[]) {
  const numbers = weeks.map((week) => Number(week.slice(1)));
  const consecutive = numbers.every((value, index) => index === 0 || value === numbers[index - 1] + 1);
  return consecutive && weeks.length > 1 ? `${weeks[0]}–${weeks.at(-1)}` : weeks.join(", ");
}

/** Cellule vide d'une grille à remplir après la soutenance. */
function Blank() {
  return <span className="pm-blank" title="À remplir après la soutenance">—</span>;
}

export default async function EvaluationPhasePage() {
  const member = await requireMember();
  const progress = new Map((await listRequirementProgress(getDb(), member.projectId)).map((row) => [row.ref, row]));

  return (
    <ProjectShell currentPage="Gestion de projet">
      <section className="pm-page">
        <PhaseHero description={phase.lead} document="phase-6" number={6} question="Qu’a-t-on appris ?" title="Évaluation." />

        <SectionNav items={sections} label="Sections de la phase 6" />

        <PmSection id="cadre" kicker="01 · CADRE" lead={phase.scope.text} title="Un cadre préparé, des résultats à venir">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Élément</th><th>Ce qui sert de référence</th><th>Source</th></tr></thead>
              <tbody>{phase.scope.rows.map((row) => <tr key={row.item}><th scope="row">{row.item}</th><td>{row.reference}</td><td className="pm-muted">{row.source}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.scope.note}</PmNote>
        </PmSection>

        <PmSection id="deroulement" kicker="02 · DÉROULEMENT" lead="Le bilan proposé, après la soutenance." title="Quatre étapes">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Étape</th><th>Contenu</th><th>Qui</th></tr></thead>
              <tbody>{phase.process.map((row) => <tr key={row.step}><th scope="row">{row.step}</th><td>{row.content}</td><td className="pm-nowrap">{row.who}</td></tr>)}</tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="axes" kicker="03 · CE QUE L’ON ÉVALUE" title="Cinq axes, cinq questions">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Axe</th><th>Question</th><th>Où trouver la réponse</th></tr></thead>
              <tbody>{phase.axes.map((row) => <tr key={row.axis}><th scope="row">{row.axis}</th><td>{row.question}</td><td className="pm-muted">{row.where}</td></tr>)}</tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="exigences" kicker="04 · BILAN DES EXIGENCES" lead={phase.requirementsNote} title="Prévu, obtenu">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Exigence</th><th>Semaines prévues</th><th>État actuel</th><th>Livrables liés</th><th>Versions soumises</th><th>Semaine d’approbation</th><th>Observation</th></tr></thead>
              <tbody>
                {projectRequirements.map((requirement) => {
                  const row = progress.get(requirement.ref);
                  const versions = row?.deliverables.reduce((total, d) => total + d.versionCount, 0) ?? 0;
                  return (
                    <tr className={row?.satisfied ? "is-main" : undefined} key={requirement.ref}>
                      <th scope="row"><Link className="pm-req-link" href="/exigences">{requirement.ref}</Link></th>
                      <td className="pm-nowrap">{formatWeeks(requirement.weeks)}</td>
                      <td><span className={`pm-live-state pm-live-${row?.state ?? "pending"}`}>{stateLabels[row?.state ?? "pending"]}</span></td>
                      <td>{row?.deliverables.length ?? 0}</td>
                      <td>{versions}</td>
                      <td><Blank /></td>
                      <td><Blank /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <PmNote>État, livrables et versions sont lus dans l’application ; la semaine d’approbation et l’observation se rempliront au bilan, une fois S1 datée.</PmNote>
        </PmSection>

        <PmSection id="indicateurs" kicker="05 · INDICATEURS" lead="Des mesures simples, calculées au moment du bilan." title="Indicateurs de bilan">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Indicateur</th><th>Calcul</th><th>Source</th><th>Valeur</th></tr></thead>
              <tbody>{phase.indicators.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.formula}</td><td className="pm-muted">{row.source}</td><td><Blank /></td></tr>)}</tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="risques" kicker="06 · REVUE DES RISQUES" lead="Les risques de l’étude suivis en phase 4, confrontés à ce qui s’est réellement passé." title="Les risques se sont-ils réalisés ?">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Réf.</th><th>Risque</th><th>Survenu ?</th><th>Effet constaté</th><th>La réponse a-t-elle marché ?</th></tr></thead>
              <tbody>{phase.risks.map((row) => <tr key={row.ref}><th scope="row">{row.ref}</th><td>{row.risk}</td><td><Blank /></td><td><Blank /></td><td><Blank /></td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.risksNote} <Link href="/gestion-projet/execution#risques">Voir le registre de la phase 4 →</Link></PmNote>
        </PmSection>

        <PmSection id="retour" kicker="07 · RETOUR D’EXPÉRIENCE" lead={phase.lessons.lead} title="Ce qui a marché, ce qui a freiné">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Thème</th><th>Constat</th><th>Cause</th><th>Recommandation</th></tr></thead>
              <tbody>{phase.lessons.themes.map((theme) => <tr key={theme}><th scope="row">{theme}</th><td><Blank /></td><td><Blank /></td><td><Blank /></td></tr>)}</tbody>
            </table>
          </div>
          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Recommandations</caption>
              <thead><tr><th>Pour qui</th><th>Recommandations</th></tr></thead>
              <tbody>{phase.recommendations.map((row) => <tr key={row.audience}><th scope="row">{row.audience}</th><td><Blank />{row.hint ? <span className="pm-muted"> ({row.hint.charAt(0).toLowerCase() + row.hint.slice(1)})</span> : null}</td></tr>)}</tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="cloture" kicker="08 · CLÔTURE" lead="Ce qu’il reste à faire pour fermer le projet." title="Clôturer le projet">
          <DataToCollect items={phase.closing} />
          <PmNote>Les grilles, les indicateurs de bilan et le déroulement sont des propositions de l’équipe d’étude ; aucun résultat n’est prérempli. Version texte : <code>docs/15-phase-6-evaluation.md</code>.</PmNote>
        </PmSection>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
