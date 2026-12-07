import Link from "next/link";
import { DeliverableStatusChip } from "@/components/deliverables/deliverable-ui";
import { RequirementsIllustration } from "@/components/illustrations";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { projectRequirements } from "@/entities/requirements/model/requirements";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { listRequirementProgress } from "@/server/deliverables/deliverable-store";
import { progressPercent } from "@/server/domain/deliverable-rules";

export default async function RequirementsPage() {
  const member = await requireMember();
  const progress = await listRequirementProgress(getDb(), member.projectId);
  const satisfiedCount = progress.filter((p) => p.satisfied).length;
  const total = projectRequirements.length;

  return (
    <ProjectShell currentPage="Exigences">
      <section className="requirements-page">
        <div className="requirements-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />LE CADRE DU PROJET</p>
            <h1>Neuf exigences.<br/><span>Une solution globale.</span></h1>
            <p className="welcome-description">Les résultats attendus de l’assignation, reliés aux semaines de travail et aux livrables du plan source.</p>
          </div>
          <div className="requirements-heading-art"><RequirementsIllustration /></div>
        </div>

        <div className="requirements-summary">
          <span className="requirements-summary-icon"><RequirementsIllustration /></span>
          <div><strong>{satisfiedCount} exigence{satisfiedCount > 1 ? "s" : ""} satisfaite{satisfiedCount > 1 ? "s" : ""} sur {total}</strong><p>Une exigence est satisfaite lorsque tous les livrables qui lui sont liés (au moins un) sont approuvés par l’encadreur.</p></div>
          <span className="requirements-summary-count requirements-progress-count">{satisfiedCount}/{total} · {progressPercent(satisfiedCount, total)} %</span>
        </div>

        <div className="requirements-grid">
          {projectRequirements.map((requirement, index) => {
            const state = progress.find((p) => p.ref === requirement.ref);
            return (
            <article className={`requirement-card${state?.satisfied ? " requirement-card-satisfied" : ""}`} key={requirement.ref}>
              <div className="requirement-card-top"><span className="requirement-ref">{requirement.ref}</span><span className="requirement-index">EXIGENCE {String(index + 1).padStart(2, "0")}</span></div>
              <p className={`requirement-state ${state?.satisfied ? "requirement-state-ok" : ""}`}>{state?.satisfied ? "✓ Satisfaite" : state?.deliverables.length ? "Non satisfaite" : "Aucun livrable lié"}</p>
              <h2>{requirement.title}</h2>
              <p className="requirement-description">{requirement.description}</p>
              <div className="requirement-weeks"><span>SEMAINES</span><div>{requirement.weeks.map((week) => <span key={week}>{week}</span>)}</div></div>
              {requirement.relatedWeeks && <p className="requirement-related-weeks">Travail connexe au calendrier : {requirement.relatedWeeks.join(", ")}</p>}
              <div className="requirement-deliverable"><span className="deliverable-mark"/><div><small>LIVRABLE PRINCIPAL</small><strong>{requirement.deliverable}</strong></div></div>
              {state?.deliverables.length ? (
                <ul className="requirement-linked">
                  {state.deliverables.map((d) => <li key={d.id}><DeliverableStatusChip status={d.status} /><Link href={`/livrables/${d.id}`}>{d.title}</Link></li>)}
                </ul>
              ) : null}
            </article>
            );
          })}
        </div>

        <p className="requirements-source-note">Références et calendrier repris du plan de travail du projet de sortie. L’état de chaque exigence est calculé à partir des livrables suivis ; il n’est jamais déduit des tâches.</p>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
