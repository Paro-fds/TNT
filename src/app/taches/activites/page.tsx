import Link from "next/link";
import { createActivityAction, deleteActivityAction, renameActivityAction } from "@/app/taches/actions";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { ActivityItem, CreateActivityForm } from "@/components/tasks/activity-forms";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { canManageTasks } from "@/server/domain/task-rules";
import { listActivities, listWeeks } from "@/server/tasks/task-store";

export default async function ActivitiesPage() {
  const member = await requireMember();
  const manager = canManageTasks(member.role);
  const db = getDb();
  const [weeks, activities] = await Promise.all([listWeeks(db, member.projectId), listActivities(db, member.projectId)]);
  // Le responsable voit toutes les semaines pour en ajouter ; les autres, seulement celles qui ont des activités.
  const shown = manager ? weeks : weeks.filter((w) => activities.some((a) => a.weekNumber === w.number));

  return (
    <ProjectShell currentPage="Tâches">
      <section className="tasks-page">
        <div className="tasks-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />TÂCHES DU GROUPE</p>
            <h1>Les activités,<br/><span>semaine par semaine.</span></h1>
            <p className="welcome-description">Une activité regroupe des tâches d’une même semaine. Elle sert à les ranger ; elle n’a pas d’état propre.</p>
          </div>
        </div>

        <nav aria-label="Vues des tâches" className="task-tabs">
          <Link href="/taches">Tâches suivies</Link>
          <Link href="/taches?vue=plan">Plan de travail</Link>
          <Link aria-current="page" href="/taches/activites">Activités</Link>
        </nav>

        <div className="tasks-source-note"><span className="tasks-note-mark">i</span><p>{manager ? "Seul le responsable crée, renomme et supprime les activités. Supprimer une activité ne supprime pas ses tâches." : "Le responsable du projet gère les activités ; elles s’affichent ici en lecture seule."}</p></div>

        {shown.length ? (
          <div className="task-activity-list">
            {shown.map((week) => {
              const items = activities.filter((a) => a.weekNumber === week.number);
              return (
                <section className="task-activity-week" key={week.number}>
                  <header><span className="task-week-number">S{week.number}</span><strong>{week.title}</strong><small>{items.length ? `${items.length} ${items.length > 1 ? "activités" : "activité"}` : "Aucune activité"}</small></header>
                  {items.length ? (
                    <ul>
                      {items.map((item) =>
                        manager ? (
                          <ActivityItem
                            deleteAction={deleteActivityAction.bind(null, item.id)}
                            key={item.id}
                            renameAction={renameActivityAction.bind(null, item.id)}
                            taskCount={item.taskCount}
                            title={item.title}
                          />
                        ) : (
                          <li key={item.id}><span className="task-activity-name">{item.title}</span><span className="task-muted">{item.taskCount} {item.taskCount > 1 ? "tâches" : "tâche"}</span></li>
                        ),
                      )}
                    </ul>
                  ) : null}
                  {manager ? <CreateActivityForm action={createActivityAction} weekNumber={week.number} /> : null}
                </section>
              );
            })}
          </div>
        ) : (
          <div className="task-empty-state">
            <span>⌕</span>
            <strong>Aucune activité pour l’instant</strong>
            <p>Le responsable du projet crée les activités, semaine par semaine.</p>
          </div>
        )}

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
