import Link from "next/link";
import { DataToCollect, PhaseHero, PmNote, PmSection, SectionNav } from "@/components/management/management-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { type AcceptanceOrigin, acceptanceOriginLabels, acceptancePhase as phase } from "@/entities/management/model/phase-acceptance";

const sections = [
  { id: "cadre", label: "Cadre" },
  { id: "entree", label: "Entrée" },
  { id: "criteres", label: "Critères" },
  { id: "deroulement", label: "S19–S24" },
  { id: "rapport", label: "Rapport final" },
  { id: "soutenance", label: "Soutenance" },
  { id: "remise", label: "Remise" },
  { id: "reseau", label: "Recette du réseau" },
  { id: "a-decider", label: "À décider" },
];

function OriginBadge({ origin }: { origin: AcceptanceOrigin }) {
  return <span className={`pm-badge pm-origin-${origin}`}>{acceptanceOriginLabels[origin]}</span>;
}

function PartHeading({ letter, title, text }: { letter: string; title: string; text: string }) {
  return (
    <div className="pm-part">
      <span>PARTIE {letter}</span>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

export default function AcceptancePhasePage() {
  const network = phase.network;
  return (
    <ProjectShell currentPage="Gestion de projet">
      <section className="pm-page">
        <PhaseHero description={phase.lead} document="phase-5" number={5} question="Les livrables sont-ils acceptés ?" title="Recette et mise en exploitation." />

        <SectionNav items={sections} label="Sections de la phase 5" />

        <PmSection id="cadre" kicker="01 · CADRE" lead={phase.scope.text} title="Deux recettes, deux niveaux d’engagement">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Élément</th><th>Ce qui est fixé</th><th>Origine</th></tr></thead>
              <tbody>{phase.scope.rows.map((row) => <tr key={row.item}><th scope="row">{row.item}</th><td>{row.fixed}</td><td><OriginBadge origin={row.origin} /></td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.scope.note}</PmNote>
        </PmSection>

        <PartHeading letter="A" text="Faire accepter les exigences E1 à E9, corriger, finaliser, soutenir, déposer et remettre l’étude." title="Recette du PFE" />

        <PmSection id="entree" kicker="02 · CONDITIONS D’ENTRÉE" lead={phase.entry.lead} title="Faire le point avant S19">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Élément</th><th>Où le lire</th><th>Ce qu’il faut savoir</th></tr></thead>
              <tbody>{phase.entry.rows.map((row) => <tr key={row.item}><th scope="row">{row.item}</th><td><Link href={row.href}>{row.where}</Link></td><td>{row.need}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.entry.note}</PmNote>
        </PmSection>

        <PmSection id="criteres" kicker="03 · CRITÈRES D’ACCEPTATION" lead={phase.criteria.lead} title="Ce que chaque livrable doit montrer">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Exigence</th><th>Livrable (plan)</th><th>Critère proposé</th><th>Preuve</th></tr></thead>
              <tbody>
                {phase.criteria.rows.map((row) => (
                  <tr key={row.ref}>
                    <th scope="row"><Link className="pm-req-link" href="/exigences">{row.ref}</Link></th>
                    <td>{row.deliverable}</td>
                    <td>{row.criterion}</td>
                    <td className="pm-muted">{row.proof}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PmSection>

        <PmSection id="deroulement" kicker="04 · DÉROULEMENT" lead={phase.schedule.lead} title="Corrections, version finale, soutenance">
          <div className="pm-card-grid">
            {phase.schedule.steps.map((step) => (
              <article className="pm-card" key={step.weeks}>
                <span className="pm-card-index">{step.weeks}</span>
                <strong>{step.title}</strong>
                <p>{step.output}</p>
                <p className="pm-muted">{step.who}</p>
              </article>
            ))}
          </div>
          <PmNote>{phase.schedule.note} <Link href="/livrables">Ouvrir les livrables →</Link></PmNote>
        </PmSection>

        <PmSection id="rapport" kicker="05 · RAPPORT FINAL" lead={phase.finalReport.lead} title="Liste de contrôle du rapport final">
          <ul className="pm-checklist">{phase.finalReport.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
        </PmSection>

        <PmSection id="soutenance" kicker="06 · SOUTENANCE" lead={phase.defense.lead} title="Préparer la soutenance">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Partie</th><th>Contenu</th><th>Présentée par (proposition)</th></tr></thead>
              <tbody>{phase.defense.parts.map((row) => <tr key={row.part}><th scope="row">{row.part}</th><td>{row.content}</td><td className="pm-nowrap">{row.by}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.defense.note}</PmNote>
        </PmSection>

        <PmSection id="remise" kicker="07 · MISE EN EXPLOITATION" lead={phase.handover.lead} title="Remettre l’étude">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead><tr><th>Destinataire</th><th>Ce qui est remis</th><th>Statut</th></tr></thead>
              <tbody>{phase.handover.rows.map((row) => <tr key={row.to}><th scope="row">{row.to}</th><td>{row.what}</td><td className="pm-muted">{row.status}</td></tr>)}</tbody>
            </table>
          </div>
          <PmNote>{phase.handover.note}</PmNote>
        </PmSection>

        <PartHeading letter="B" text="Une recommandation de l’étude pour réceptionner le réseau que d’autres construiront. Aucun seuil chiffré n’est fixé ici." title="Protocole de recette du réseau TNT (proposition)" />

        <PmSection id="reseau" kicker="08 · RECETTE DU RÉSEAU" lead={network.status} title="Réceptionner le réseau, étape par étape">
          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Références de mesure</caption>
              <thead><tr><th>Référence</th><th>Objet</th><th>Usage dans la recette</th></tr></thead>
              <tbody>
                {network.references.map((row) => (
                  <tr key={row.ref}><th scope="row"><a href={row.url} rel="noreferrer" target="_blank">{row.ref}</a></th><td>{row.object}</td><td className="pm-muted">{row.use}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <PmNote>{network.referencesNote}</PmNote>

          <div className="pm-table-wrap">
            <table className="pm-table">
              <caption>Étapes de recette</caption>
              <thead><tr><th>Étape</th><th>Ce qu’on vérifie</th><th>Méthode ou référence</th><th>Critère</th><th>Lot WBS</th></tr></thead>
              <tbody>
                {network.steps.map((row, index) => (
                  <tr key={row.step}>
                    <th scope="row">{index + 1}. {row.step}</th>
                    <td>{row.check}</td>
                    <td className="pm-muted">{row.method}</td>
                    <td>{row.criterion}</td>
                    <td className="pm-nowrap">{row.wbs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pm-two-col">
            <div className="pm-table-wrap">
              <table className="pm-table">
                <caption>Organisation proposée</caption>
                <thead><tr><th>Rôle</th><th>Qui</th></tr></thead>
                <tbody>{network.organization.map((row) => <tr key={row.role}><th scope="row">{row.role}</th><td>{row.who}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="pm-table-wrap">
              <table className="pm-table">
                <caption>Place dans l’étude</caption>
                <thead><tr><th>Exigence</th><th>Apport</th><th>Membre</th></tr></thead>
                <tbody>
                  {network.inStudy.map((row) => (
                    <tr key={row.ref}><th scope="row"><Link className="pm-req-link" href="/exigences">{row.ref}</Link></th><td>{row.contribution}</td><td className="pm-nowrap">{row.owner}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <PmNote>{network.organizationNote}</PmNote>
        </PmSection>

        <PmSection id="a-decider" kicker="09 · À OBTENIR OU À DÉCIDER" lead={phase.exit} title="À obtenir ou à décider">
          <DataToCollect items={phase.toDecide} />
          <PmNote>Les critères d’acceptation, la structure de la soutenance, la remise aux institutions et toute la partie B sont des propositions de l’équipe d’étude, pas des données officielles. Version texte : <code>docs/14-phase-5-recette-et-mise-en-exploitation.md</code>.</PmNote>
        </PmSection>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
