import Link from "next/link";
import { CommentCount } from "@/components/comments/comment-thread";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { countCommentsBy } from "@/server/comments/comment-store";
import { type PlanLink, ProjectTaskBrowser } from "@/components/project-task-browser";
import { TaskAvatars, TaskPriorityMark, TaskStatusChip } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { canBeAssigned, canManageTasks, taskStatuses, type TaskStatus, taskStatusLabels } from "@/server/domain/task-rules";
import { listPlannedResponsibilities, listProjectMembers, listRequirements, listTasks, listWeeks } from "@/server/tasks/task-store";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
  const member = await requireMember();
  const params = await searchParams;
  const view = one(params.vue) === "plan" ? "plan" : "registre";
  const manager = canManageTasks(member.role);

  return (
    <ProjectShell currentPage="Tâches">
      <section className="tasks-page">
        <div className="tasks-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />TÂCHES DU GROUPE</p>
            <h1>Le travail de chacun,<br/><span>au bon moment.</span></h1>
            <p className="welcome-description">Les tâches réelles et leur état, à côté des responsabilités du plan de travail dont elles viennent.</p>
          </div>
          <div aria-hidden="true" className="tasks-heading-art"><span className="tasks-art-line line-a"/><span className="tasks-art-line line-b"/><span className="tasks-art-line line-c"/><i/><b/><em/></div>
        </div>

        <nav aria-label="Vues des tâches" className="task-tabs">
          <Link aria-current={view === "registre" ? "page" : undefined} href="/taches">Tâches suivies</Link>
          <Link aria-current={view === "plan" ? "page" : undefined} href="/taches?vue=plan">Plan de travail</Link>
          <Link href="/taches/activites">Activités</Link>
          {manager ? <Link className="task-primary-button task-tabs-action" href="/taches/nouvelle">Nouvelle tâche</Link> : null}
        </nav>

        {view === "plan" ? <PlanView manager={manager} projectId={member.projectId} /> : <Register memberId={member.memberId} params={params} projectId={member.projectId} />}

        <PageFooter />
      </section>
    </ProjectShell>
  );
}

async function PlanView({ projectId, manager }: { projectId: string; manager: boolean }) {
  const planned = await listPlannedResponsibilities(getDb(), projectId);
  const planLinks: Record<string, PlanLink> = Object.fromEntries(
    planned.map((row) => [`${row.weekNumber}-${row.planRef}`, { taskCount: row.taskCount, createHref: manager ? `/taches/nouvelle?depuis=${row.id}` : undefined }]),
  );
  return (
    <>
      <div className="tasks-source-note"><span className="tasks-note-mark">i</span><p>Responsabilités du plan de travail, en lecture seule. {manager ? "« Créer la tâche » ouvre une tâche réelle préremplie à partir de la responsabilité." : "Le responsable du projet crée les tâches réelles à partir de ces responsabilités."}</p></div>
      <ProjectTaskBrowser planLinks={planLinks} />
    </>
  );
}

async function Register({ projectId, memberId, params }: { projectId: string; memberId: string; params: Awaited<SearchParams> }) {
  const db = getDb();
  const [tasks, members, weeks, requirements, commentCounts] = await Promise.all([listTasks(db, projectId), listProjectMembers(db, projectId), listWeeks(db, projectId), listRequirements(db, projectId), countCommentsBy(db, projectId, "task")]);
  const assignable = members.filter((m) => canBeAssigned(m.role));

  const memberFilter = one(params.membre);
  const weekFilter = Number(one(params.semaine)) || null;
  const statusFilter = (taskStatuses as readonly string[]).includes(one(params.etat)) ? (one(params.etat) as TaskStatus) : null;
  const personId = memberFilter === "moi" ? memberId : memberFilter;
  const requirementFilter = requirements.some((r) => r.ref === one(params.exigence)) ? one(params.exigence) : "";

  const filtered = tasks.filter(
    (t) =>
      (!personId || t.assignees.some((a) => a.id === personId)) &&
      (!weekFilter || t.weekNumber === weekFilter) &&
      (!statusFilter || t.status === statusFilter) &&
      (!requirementFilter || t.requirementRefs.includes(requirementFilter)),
  );
  const counts = Object.fromEntries(taskStatuses.map((s) => [s, tasks.filter((t) => t.status === s).length])) as Record<TaskStatus, number>;
  const groups = [...new Set(filtered.map((t) => t.weekNumber))].map((n) => ({ number: n, title: weeks.find((w) => w.number === n)?.title ?? "", tasks: filtered.filter((t) => t.weekNumber === n) }));
  const filtersActive = Boolean(memberFilter || weekFilter || statusFilter || requirementFilter);

  return (
    <>
      <section aria-label="Tâches par état" className="task-counters">
        {taskStatuses.map((s) => (
          <Link aria-current={statusFilter === s ? "true" : undefined} className={`task-counter task-counter-${s}`} href={statusFilter === s ? "/taches" : `/taches?etat=${s}`} key={s}>
            <strong>{counts[s]}</strong><span>{taskStatusLabels[s]}</span>
          </Link>
        ))}
      </section>

      <form action="/taches" className="task-filters task-register-filters">
        <label className="task-filter-field">
          <span>Personne</span>
          <select defaultValue={memberFilter} name="membre">
            <option value="">Toutes</option>
            <option value="moi">Mes tâches</option>
            {assignable.map((m) => <option key={m.id} value={m.id}>{m.name}{m.planRef ? ` · ${m.planRef}` : ""}</option>)}
          </select>
        </label>
        <label className="task-filter-field">
          <span>Semaine</span>
          <select defaultValue={weekFilter ?? ""} name="semaine">
            <option value="">Toutes les semaines</option>
            {weeks.map((w) => <option key={w.number} value={w.number}>S{w.number} · {w.title}</option>)}
          </select>
        </label>
        <label className="task-filter-field">
          <span>État</span>
          <select defaultValue={statusFilter ?? ""} name="etat">
            <option value="">Tous les états</option>
            {taskStatuses.map((s) => <option key={s} value={s}>{taskStatusLabels[s]}</option>)}
          </select>
        </label>
        <label className="task-filter-field">
          <span>Exigence</span>
          <select defaultValue={requirementFilter} name="exigence">
            <option value="">Toutes</option>
            {requirements.map((r) => <option key={r.id} value={r.ref}>{r.ref} · {r.title}</option>)}
          </select>
        </label>
        <div className="task-filter-buttons">
          <button className="task-primary-button" type="submit">Filtrer</button>
          {filtersActive ? <Link className="task-clear-button" href="/taches">Effacer</Link> : null}
        </div>
      </form>

      <div aria-live="polite" className="task-results-heading">
        <strong>{filtered.length} {filtered.length > 1 ? "tâches" : "tâche"}{filtersActive ? ` sur ${tasks.length}` : ""}</strong>
        <span>L’avancement du projet se mesure aux exigences satisfaites, pas au nombre de tâches terminées.</span>
      </div>

      {groups.length ? (
        <div className="task-week-list">
          {groups.map((group) => (
            <section className="task-register-week" key={group.number}>
              <header><span className="task-week-number">S{group.number}</span><strong>{group.title}</strong><small>{group.tasks.length} {group.tasks.length > 1 ? "tâches" : "tâche"}</small></header>
              <ul>
                {group.tasks.map((t) => (
                  <li key={t.id}>
                    <TaskStatusChip status={t.status} />
                    <span>
                      <Link className="task-register-title" href={`/taches/${t.id}`}>{t.title}</Link>
                      {t.activityTitle ? <span className="task-register-sub">Activité : {t.activityTitle}</span> : null}
                    </span>
                    <span className="task-register-meta">
                      {t.requirementRefs.map((ref) => <span className="task-req-tag" key={ref}>{ref}</span>)}
                      {t.status === "a_faire" && t.openDependencyCount ? <span className="task-waiting-badge">En attente de {t.openDependencyCount} {t.openDependencyCount > 1 ? "tâches" : "tâche"}</span> : null}
                      <CommentCount count={commentCounts.get(t.id)} />
                      <TaskPriorityMark priority={t.priority} />
                      {t.dueWeek ? <span className="task-muted">Échéance S{t.dueWeek}</span> : null}
                      {t.plannedResponsibilityId ? <span className="task-from-plan">Plan</span> : null}
                    </span>
                    <TaskAvatars people={t.assignees} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="task-empty-state">
          <span>⌕</span>
          {tasks.length ? <strong>Aucune tâche ne correspond aux filtres</strong> : <strong>Aucune tâche n’a encore été créée</strong>}
          <p>{tasks.length ? "Modifiez ou effacez les filtres." : "Le responsable du projet crée les tâches, à la main ou à partir de l’onglet « Plan de travail »."}</p>
          {tasks.length ? <Link href="/taches">Effacer les filtres</Link> : <Link href="/taches?vue=plan">Voir le plan de travail</Link>}
        </div>
      )}
    </>
  );
}
