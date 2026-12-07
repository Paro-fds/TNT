import Link from "next/link";
import { notFound } from "next/navigation";
import { updateDeliverableAction } from "@/app/livrables/actions";
import { DeliverableForm } from "@/components/deliverables/deliverable-form";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getDeliverableDetail } from "@/server/deliverables/deliverable-store";
import { canManageDeliverables, canOwnDeliverable } from "@/server/domain/deliverable-rules";
import { listProjectMembers, listRequirements, listWeeks } from "@/server/tasks/task-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditDeliverablePage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const db = getDb();
  const [detail, members, weeks, requirements] = await Promise.all([
    getDeliverableDetail(db, member.projectId, id),
    listProjectMembers(db, member.projectId),
    listWeeks(db, member.projectId),
    listRequirements(db, member.projectId),
  ]);
  if (!detail) notFound();

  return (
    <ProjectShell currentPage="Livrables">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href={`/livrables/${id}`}>← {detail.title}</Link>
        <div className="task-panel">
          <p className="section-kicker">MODIFIER LE LIVRABLE</p>
          <h1 className="task-detail-title">{detail.title}</h1>
          {canManageDeliverables(member.role) ? (
            <DeliverableForm
              action={updateDeliverableAction.bind(null, id)}
              cancelHref={`/livrables/${id}`}
              members={members.filter((m) => canOwnDeliverable(m.role))}
              requirements={requirements}
              submitLabel="Enregistrer"
              values={{
                title: detail.title,
                description: detail.description ?? "",
                dueWeek: detail.dueWeek,
                assigneeIds: detail.assignees.map((a) => a.id),
                requirementIds: detail.requirements.map((r) => r.id),
              }}
              weeks={weeks}
            />
          ) : (
            <p>Seul le responsable du projet modifie les livrables.</p>
          )}
        </div>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
