import Link from "next/link";
import { notFound } from "next/navigation";
import { changeTaskStatusAction, deleteTaskAction } from "@/app/taches/actions";
import { CommentThread } from "@/components/comments/comment-thread";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { TaskDeleteButton } from "@/components/tasks/task-delete-button";
import { TaskStatusControls } from "@/components/tasks/task-status-controls";
import { describeTaskEvent, formatDateTime, TaskAvatars, TaskPriorityMark, TaskStatusChip } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { availableTaskActions, canManageTasks, taskPriorityLabels, taskStatusLabels } from "@/server/domain/task-rules";
import { getTaskDetail } from "@/server/tasks/task-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const detail = await getTaskDetail(getDb(), member.projectId, id);
  if (!detail) notFound();

  const manager = canManageTasks(member.role);
  const available = availableTaskActions(
    { memberId: member.memberId, role: member.role },
    { status: detail.status, blockedFromStatus: detail.blockedFromStatus, assigneeIds: detail.assignees.map((a) => a.id), openDependencyCount: detail.openDependencyCount },
  );
  const lastBlock = detail.status === "bloquee" ? [...detail.events].reverse().find((e) => e.type === "task.status_changed" && e.details?.action === "block") : undefined;
  const lastRefusal = detail.status === "en_cours" ? [...detail.events].reverse().find((e) => e.type === "task.status_changed") : undefined;

  return (
    <ProjectShell currentPage="Tâches">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href="/taches">← Tâches</Link>

        <article className="task-panel">
          <header className="task-detail-header">
            <div>
              <p className="section-kicker">S{detail.weekNumber} · {detail.weekTitle.toUpperCase()}</p>
              <h1 className="task-detail-title">{detail.title}</h1>
              <div className="task-detail-tags"><TaskStatusChip status={detail.status} /><TaskPriorityMark priority={detail.priority} /></div>
            </div>
            {manager ? (
              <div className="task-detail-admin">
                <Link className="task-secondary-button" href={`/taches/${detail.id}/modifier`}>Modifier</Link>
                <TaskDeleteButton action={deleteTaskAction.bind(null, detail.id)} title={detail.title} />
              </div>
            ) : null}
          </header>

          {detail.status === "bloquee" && lastBlock?.details?.comment ? (
            <p className="task-alert task-alert-blocked"><strong>Bloquée depuis « {taskStatusLabels[detail.blockedFromStatus ?? "a_faire"]} »</strong> — {String(lastBlock.details.comment)}</p>
          ) : null}
          {lastRefusal?.details?.action === "refuse" && lastRefusal.details.comment ? (
            <p className="task-alert"><strong>Clôture refusée</strong> — {String(lastRefusal.details.comment)}</p>
          ) : null}

          {detail.status === "a_faire" && detail.openDependencyCount ? (
            <p className="task-alert task-alert-waiting">
              <strong>En attente</strong> — la tâche pourra commencer quand {detail.openDependencyCount > 1 ? `les ${detail.openDependencyCount} tâches dont elle dépend seront terminées` : "la tâche dont elle dépend sera terminée"}.
            </p>
          ) : null}

          <TaskStatusControls action={changeTaskStatusAction.bind(null, detail.id)} available={available} key={`${detail.status}-${detail.events.length}`} />
          {!available.length && member.role !== "encadreur" && detail.status !== "terminee" ? (
            <p className="task-muted task-hint">{manager ? "Aucune action d’état pour vous à ce stade : les membres affectés font avancer la tâche." : "Seuls les membres affectés et le responsable changent l’état de cette tâche."}</p>
          ) : null}

          <dl className="task-facts">
            <div><dt>Personnes affectées</dt><dd><TaskAvatars people={detail.assignees} />{detail.assignees.length ? <span className="task-names">{detail.assignees.map((a) => a.name).join(", ")}</span> : null}</dd></div>
            <div><dt>Semaine</dt><dd>S{detail.weekNumber}</dd></div>
            <div><dt>Échéance</dt><dd>{detail.dueWeek ? `Fin de S${detail.dueWeek}` : "—"}</dd></div>
            <div><dt>Priorité</dt><dd>{taskPriorityLabels[detail.priority]}</dd></div>
            <div><dt>Durée estimée</dt><dd>{detail.estimatedHours ? `${detail.estimatedHours.replace(".", ",")} h` : "—"}</dd></div>
            <div><dt>Activité</dt><dd>{detail.activity ? detail.activity.title : "—"}</dd></div>
            <div><dt>Exigences liées</dt><dd>{detail.requirements.length ? detail.requirements.map((r) => <Link className="task-req-tag" href="/exigences" key={r.id} title={r.title}>{r.ref}</Link>) : "—"}</dd></div>
            <div><dt>Créée par</dt><dd>{detail.createdByName}, le {formatDateTime(detail.createdAt)}</dd></div>
          </dl>

          {detail.description ? <div className="task-description"><p className="pm-subtitle">Description</p><p>{detail.description}</p></div> : null}

          {detail.dependencies.length || detail.dependents.length ? (
            <div className="task-links">
              {detail.dependencies.length ? (
                <div>
                  <p className="pm-subtitle">Dépend de</p>
                  <ul>{detail.dependencies.map((t) => <li key={t.id}><TaskStatusChip status={t.status} /><Link href={`/taches/${t.id}`}>{t.title}</Link><span className="task-muted">S{t.weekNumber}</span></li>)}</ul>
                </div>
              ) : null}
              {detail.dependents.length ? (
                <div>
                  <p className="pm-subtitle">Attendue par</p>
                  <ul>{detail.dependents.map((t) => <li key={t.id}><TaskStatusChip status={t.status} /><Link href={`/taches/${t.id}`}>{t.title}</Link><span className="task-muted">S{t.weekNumber}</span></li>)}</ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {detail.plannedResponsibility ? (
            <p className="task-plan-origin">Issue du plan de travail : <strong>S{detail.plannedResponsibility.weekNumber} · {detail.plannedResponsibility.planRef}</strong> — {detail.plannedResponsibility.description}</p>
          ) : null}
        </article>

        <CommentThread projectId={member.projectId} target={{ kind: "task", id: detail.id }} />

        <section aria-labelledby="historique" className="task-panel">
          <h2 className="task-section-title" id="historique">Historique</h2>
          <ol className="task-history">
            {detail.events.map((event) => {
              const { text, comment } = describeTaskEvent(event);
              return (
                <li key={event.id}>
                  <time dateTime={event.createdAt.toISOString()}>{formatDateTime(event.createdAt)}</time>
                  <p><strong>{event.actorName}</strong> {text}</p>
                  {comment ? <blockquote>{comment}</blockquote> : null}
                </li>
              );
            })}
          </ol>
        </section>

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
