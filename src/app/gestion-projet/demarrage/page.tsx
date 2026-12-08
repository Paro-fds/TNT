import Link from "next/link";
import { DataToCollect, PhaseHero, PmNote, PmSection, SectionNav, SourceLinks } from "@/components/management/management-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { opportunityPhase as phase, viabilityStatusLabels } from "@/entities/management/model/phase-opportunity";
import { sources, sourcesConsultedOn } from "@/entities/management/model/sources";
import { advisor, projectMembers } from "@/entities/project/model/team";

const sections = [
  { id: "contexte", label: "Contexte" },
  { id: "pourquoi", label: "Pourquoi migrer" },
  { id: "viabilite", label: "Viabilité" },
  { id: "risques", label: "Risques et conclusion" },
  { id: "marche", label: "Marché" },
  { id: "strategie", label: "Stratégie" },
  { id: "equipe", label: "Équipe" },
  { id: "financement", label: "Financement" },
  { id: "donnees", label: "Données et sources" },
];

export default function OpportunityPhasePage() {
  return (
    <ProjectShell currentPage="Gestion de projet">
      <section className="pm-page">
        <PhaseHero
          description={`Porteur retenu : ${phase.owner}. ${phase.status}`}
          document="phase-1"
          number={1}
          question="Pourquoi migrer, et est-ce viable ?"
          title="Préalable et démarrage."
        />

        <SectionNav items={sections} label="Sections de la phase 1" />

        <div className="pm-part-label">Partie A · Étude d’opportunité et de viabilité</div>

        <PmSection id="contexte" kicker="A1 · CONTEXTE" lead={phase.context.lead} title="Contexte et cadre réglementaire">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Élément</th><th>Ce que disent les sources</th><th>À vérifier</th></tr></thead>
              <tbody>
                {phase.context.rows.map((row) => (
                  <tr key={row.topic}><th scope="row">{row.topic}</th><td>{row.fact} <SourceLinks keys={row.sources} /></td><td className="pm-muted">{row.check}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.context.note}</PmNote>
        </PmSection>

        <PmSection id="pourquoi" kicker="A2 · OPPORTUNITÉ" lead={phase.reasons.lead} title="Pourquoi faire la migration ?">
          <div className="pm-card-grid">
            {phase.reasons.rows.map((row, index) => (
              <article className="pm-card" key={row.reason}>
                <span className="pm-card-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{row.reason}</strong>
                <p>{row.benefit}</p>
                <SourceLinks keys={row.sources} />
              </article>
            ))}
          </div>
        </PmSection>

        <PmSection id="viabilite" kicker="A3 · VIABILITÉ" lead={phase.viability.lead} title="Étude de viabilité">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Dimension</th><th>Constat</th><th>Condition de viabilité</th><th>Statut</th></tr></thead>
              <tbody>
                {phase.viability.rows.map((row) => (
                  <tr key={row.dimension}>
                    <th scope="row">{row.dimension}</th>
                    <td>{row.finding} <SourceLinks keys={row.sources} /></td>
                    <td>{row.condition}</td>
                    <td><span className={`pm-badge pm-badge-${row.status}`}>{viabilityStatusLabels[row.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.viability.note}</PmNote>
        </PmSection>

        <PmSection id="risques" kicker="A4 · RISQUES" lead="Le risque principal est le calendrier : l’extinction doit intervenir au plus tard le 30 septembre 2027 alors que les appels d’offres des multiplex ne sont pas publiés." title="Risques et conclusion">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Risque</th><th>Signe observé</th><th>Réponse à étudier</th></tr></thead>
              <tbody>
                {phase.risks.map((row) => (
                  <tr key={row.risk}><th scope="row">{row.risk}</th><td>{row.signal} <SourceLinks keys={row.sources} /></td><td>{row.response}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pm-verdict">
            <div>
              <span className="section-kicker">CONCLUSION</span>
              <strong>{phase.conclusion.verdict}</strong>
              <p>{phase.conclusion.text}</p>
            </div>
            <ol>{phase.conclusion.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ol>
          </div>
        </PmSection>

        <div className="pm-part-label">Partie B · Business plan du programme national</div>

        <PmSection id="marche" kicker="B1 · MARCHÉ" lead={phase.market.lead} title="Analyse de marché">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Acteur</th><th>Rôle dans le marché</th><th>Ce que l’on sait</th><th>À collecter</th></tr></thead>
              <tbody>
                {phase.market.rows.map((row) => (
                  <tr key={row.actor}><th scope="row">{row.actor}</th><td>{row.role}</td><td>{row.known} <SourceLinks keys={row.sources} /></td><td className="pm-muted">{row.toCollect}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.market.note}</PmNote>
        </PmSection>

        <PmSection id="strategie" kicker="B2 · STRATÉGIE" lead={phase.strategy.lead} title="Stratégie d’implémentation">
          <div className="pm-pillars">
            {phase.strategy.pillars.map((pillar) => (
              <article key={pillar.title}><strong>{pillar.title}</strong><p>{pillar.text}</p><SourceLinks keys={pillar.sources} /></article>
            ))}
          </div>
          <ol aria-label="Feuille de route du programme" className="pm-roadmap">
            {phase.strategy.roadmap.map((step, index) => (
              <li className={step.gate ? undefined : "is-final"} key={step.name}>
                <div className="pm-roadmap-phase">
                  <span>PHASE {index + 1}</span>
                  <strong>{step.name}</strong>
                  <ul>{step.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  {step.gate ? null : <em>30 sept. 2027</em>}
                </div>
                {step.gate ? <div className="pm-roadmap-gate"><i aria-hidden="true" />{step.gate}</div> : null}
              </li>
            ))}
          </ol>
          <PmNote>{phase.strategy.roadmapNote}</PmNote>
        </PmSection>

        <PmSection id="equipe" kicker="B3 · ÉQUIPE" lead="Le programme est porté par l’État et piloté par le CONATEL ; l’étude qui le prépare est conduite par quatre étudiants et leur encadreur." title="Équipe">
          <div className="pm-two-col">
            <div className="pm-table-wrap">
              <table className="pm-table">
                <caption>Gouvernance du programme</caption>
                <thead><tr><th>Acteur</th><th>Responsabilité</th><th>Statut</th></tr></thead>
                <tbody>
                  {phase.governance.map((row) => (
                    <tr key={row.actor}><th scope="row">{row.actor}</th><td>{row.responsibility} <SourceLinks keys={row.sources} /></td><td className="pm-muted">{row.status}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pm-team-list">
              <p className="pm-subtitle">Équipe d’étude du PFE</p>
              {projectMembers.map((member) => (
                <article key={member.role}><span>{member.role}</span><div><strong>{member.name}</strong><p>{member.domain}</p></div></article>
              ))}
              <article><span>{advisor.initials}</span><div><strong>{advisor.name}</strong><p>Encadreur · validation aux rencontres S5, S9, S13 et S18</p></div></article>
              <Link className="pm-inline-link" href="/equipe">Voir l’équipe →</Link>
            </div>
          </div>
        </PmSection>

        <PmSection id="financement" kicker="B4 · FINANCEMENT" lead={phase.financing.lead} title="Plan de financement">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Postes de coûts</caption>
              <thead><tr><th>Poste</th><th>Payeur pressenti</th><th>Montant</th></tr></thead>
              <tbody>
                {phase.financing.costs.map((row) => (
                  <tr key={row.item}><th scope="row">{row.item}</th><td>{row.payer}</td><td className="pm-muted">{row.amount}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pm-formula" role="math" aria-label="Coût de l’aide égale nombre de foyers ciblés fois, prix du décodeur plus coût de distribution">
            C<sub>aide</sub> = N<sub>foyers ciblés</sub> × (P<sub>décodeur</sub> + C<sub>distribution</sub>)
          </div>
          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Sources de financement possibles</caption>
              <thead><tr><th>Source</th><th>Ce qu’elle finance</th><th>Statut</th></tr></thead>
              <tbody>
                {phase.financing.funding.map((row) => (
                  <tr key={row.source}><th scope="row">{row.source}</th><td>{row.finances} <SourceLinks keys={row.sources} /></td><td className="pm-muted">{row.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{phase.financing.principle}</PmNote>
        </PmSection>

        <PmSection id="donnees" kicker="B5 · SUITE" lead="Huit données manquent pour passer à une version chiffrée ; le membre proposé suit le domaine que lui attribue le plan de travail." title="Données à collecter et sources">
          <DataToCollect items={phase.dataToCollect} />
          <div className="pm-source-list">
            <p className="pm-subtitle">Pages consultées au {sourcesConsultedOn}</p>
            <ul>
              {Object.values(sources).map((source) => (
                <li key={source.url}><a href={source.url} {...(source.url.startsWith("http") ? { rel: "noreferrer", target: "_blank" } : {})}>{source.label} — {source.title}</a>{source.note ? <span> ({source.note})</span> : null}</li>
              ))}
            </ul>
          </div>
        </PmSection>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
