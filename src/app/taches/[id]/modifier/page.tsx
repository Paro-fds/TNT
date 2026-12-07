import Link from "next/link";
import { notFound } from "next/navigation";
import { updateTaskAction } from "@/app/taches/actions";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { TaskForm } from "@/components/tasks/task-form";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { canBeAssigned, canManageTasks } from "@/server/domain/task-rules";
import { getTaskDetail, listActivities, listProjectMembers, listRequirements, listTaskOptions, listWeeks } from "@/server/tasks/task-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const db = getDb();
  const [detail, members, weeks, activities, requirements, taskOptions] = await Promise.all([
    getTaskDetail(db, member.projectId, id),
    listProjectMembers(db, member.projectId),
    listWeeks(db, member.projectId),
    listActivities(db, member.projectId),
    listRequirements(db, member.projectId),
    listTaskOptions(db, member.projectId, id),
  ]);
  if (!detail) notFound();

  return (
    <ProjectShell currentPage="Tâches">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href={`/taches/${id}`}>← {detail.title}</Link>
        <div className="task-panel">
          <p className="section-kicker">MODIFIER LA TÂCHE</p>
          <h1 className="task-detail-title">{detail.title}</h1>
          {canManageTasks(member.role) ? (
            <TaskForm
              action={updateTaskAction.bind(null, id)}
              activities={activities}
              requirements={requirements}
              taskOptions={taskOptions}
              cancelHref={`/taches/${id}`}
              members={members.filter((m) => canBeAssigned(m.role))}
              submitLabel="Enregistrer"
              values={{
                title: detail.title,
                description: detail.description ?? "",
                weekNumber: detail.weekNumber,
                dueWeek: detail.dueWeek,
                priority: detail.priority,
                estimatedHours: detail.estimatedHours?.replace(".", ",") ?? "",
                assigneeIds: detail.assignees.map((a) => a.id),
                plannedResponsibilityId: null,
                activityId: detail.activity?.id ?? null,
                requirementIds: detail.requirements.map((r) => r.id),
                dependencyIds: detail.dependencies.map((d) => d.id),
              }}
              weeks={weeks}
            />
          ) : (
            <p>Seul le responsable du projet modifie les tâches. Vous pouvez changer l’état des tâches qui vous sont affectées depuis leur fiche.</p>
          )}
        </div>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
