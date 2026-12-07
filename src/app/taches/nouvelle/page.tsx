import Link from "next/link";
import { createTaskAction } from "@/app/taches/actions";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { TaskForm, type TaskFormValues } from "@/components/tasks/task-form";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { canBeAssigned, canManageTasks } from "@/server/domain/task-rules";
import { getPlannedResponsibility, listActivities, listProjectMembers, listRequirements, listTaskOptions, listWeeks, requirementIdsForWeek } from "@/server/tasks/task-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function NewTaskPage({ searchParams }: { searchParams: Promise<{ depuis?: string }> }) {
  const member = await requireMember();
  const { depuis } = await searchParams;

  if (!canManageTasks(member.role)) {
    return (
      <ProjectShell currentPage="Tâches">
        <section className="tasks-page task-detail-page">
          <div className="task-panel"><h1 className="task-detail-title">Création réservée au responsable</h1><p>Seul le responsable du projet crée les tâches.</p><Link href="/taches">← Retour aux tâches</Link></div>
        </section>
      </ProjectShell>
    );
  }

  const db = getDb();
  const [members, weeks, planned, activities, requirements, taskOptions] = await Promise.all([
    listProjectMembers(db, member.projectId),
    listWeeks(db, member.projectId),
    depuis && UUID.test(depuis) ? getPlannedResponsibility(db, member.projectId, depuis) : Promise.resolve(null),
    listActivities(db, member.projectId),
    listRequirements(db, member.projectId),
    listTaskOptions(db, member.projectId),
  ]);
  // Depuis le plan : exigences rattachées à la semaine, modifiables.
  const plannedRequirementIds = planned ? await requirementIdsForWeek(db, member.projectId, planned.weekNumber) : [];
  const assignable = members.filter((m) => canBeAssigned(m.role));
  const plannedOwner = planned ? assignable.find((m) => m.planRef === planned.planRef) : undefined;

  const values: TaskFormValues = {
    title: planned?.description.slice(0, 200) ?? "",
    description: "",
    weekNumber: planned?.weekNumber ?? null,
    dueWeek: null,
    priority: "normale",
    estimatedHours: "",
    assigneeIds: plannedOwner ? [plannedOwner.id] : [],
    plannedResponsibilityId: planned?.id ?? null,
    activityId: null,
    requirementIds: plannedRequirementIds,
    dependencyIds: [],
  };

  return (
    <ProjectShell currentPage="Tâches">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href={planned ? "/taches?vue=plan" : "/taches"}>← {planned ? "Plan de travail" : "Tâches"}</Link>
        <div className="task-panel">
          <p className="section-kicker">NOUVELLE TÂCHE</p>
          <h1 className="task-detail-title">Créer une tâche</h1>
          {planned ? (
            <p className="task-plan-origin">
              À partir du plan : <strong>S{planned.weekNumber} · {planned.planRef}</strong> — {planned.description}
              {plannedOwner ? null : <em> Aucun compte n’est relié à {planned.planRef} : affectez la tâche à la main ou créez d’abord le compte.</em>}
            </p>
          ) : null}
          <TaskForm action={createTaskAction} activities={activities} requirements={requirements} taskOptions={taskOptions} cancelHref={planned ? "/taches?vue=plan" : "/taches"} members={assignable} submitLabel="Créer la tâche" values={values} weeks={weeks} />
        </div>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
