import Link from "next/link";
import { createDeliverableAction } from "@/app/livrables/actions";
import { DeliverableForm, type DeliverableFormValues } from "@/components/deliverables/deliverable-form";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getPlannedWeekDeliverable } from "@/server/deliverables/deliverable-store";
import { canManageDeliverables, canOwnDeliverable } from "@/server/domain/deliverable-rules";
import { listProjectMembers, listRequirements, listWeeks, requirementIdsForWeek } from "@/server/tasks/task-store";

export default async function NewDeliverablePage({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  const member = await requireMember();
  const { semaine } = await searchParams;

  if (!canManageDeliverables(member.role)) {
    return (
      <ProjectShell currentPage="Livrables">
        <section className="tasks-page task-detail-page">
          <div className="task-panel"><h1 className="task-detail-title">Création réservée au responsable</h1><p>Seul le responsable du projet crée les livrables suivis.</p><Link href="/livrables">← Retour aux livrables</Link></div>
        </section>
      </ProjectShell>
    );
  }

  const db = getDb();
  const weekNumber = Number(semaine);
  const fromWeek = Number.isInteger(weekNumber) && weekNumber >= 1 && weekNumber <= 24;
  const [members, weeks, requirements, planned] = await Promise.all([
    listProjectMembers(db, member.projectId),
    listWeeks(db, member.projectId),
    listRequirements(db, member.projectId),
    fromWeek ? getPlannedWeekDeliverable(db, member.projectId, weekNumber) : Promise.resolve(null),
  ]);
  const plannedRequirementIds = planned ? await requirementIdsForWeek(db, member.projectId, planned.number) : [];

  const values: DeliverableFormValues = {
    title: planned?.plannedDeliverable?.slice(0, 200) ?? "",
    description: "",
    dueWeek: planned?.number ?? null,
    assigneeIds: [],
    requirementIds: plannedRequirementIds,
  };

  return (
    <ProjectShell currentPage="Livrables">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href={planned ? "/livrables?vue=plan" : "/livrables"}>← {planned ? "Livrables prévus au plan" : "Livrables"}</Link>
        <div className="task-panel">
          <p className="section-kicker">NOUVEAU LIVRABLE</p>
          <h1 className="task-detail-title">Créer un livrable suivi</h1>
          {planned ? <p className="task-plan-origin">À partir du plan : <strong>S{planned.number} · {planned.title}</strong> — {planned.plannedDeliverable}</p> : null}
          <DeliverableForm
            action={createDeliverableAction}
            cancelHref={planned ? "/livrables?vue=plan" : "/livrables"}
            members={members.filter((m) => canOwnDeliverable(m.role))}
            requirements={requirements}
            submitLabel="Créer le livrable"
            values={values}
            weeks={weeks}
          />
        </div>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
