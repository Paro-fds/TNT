import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentThread } from "@/components/comments/comment-thread";
import { DeliverableStatusChip } from "@/components/deliverables/deliverable-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { projectWeeks } from "@/entities/planning/model/plan";
import { requireMember } from "@/server/auth/session";
import { getMilestoneByNumber, listDeliverablesDueInWeek } from "@/server/comments/comment-store";
import { getDb } from "@/server/db";

/** Une rencontre prévue au plan (jalon) : objet, résultat à présenter, livrables de la semaine et commentaires. */
export default async function MeetingPage({ params }: { params: Promise<{ numero: string }> }) {
  const member = await requireMember();
  const { numero } = await params;
  const number = Number(numero);
  if (!Number.isInteger(number) || number < 1) notFound();
  const db = getDb();
  const meeting = await getMilestoneByNumber(db, member.projectId, number);
  if (!meeting) notFound();
  const planned = projectWeeks.find((week) => week.number === meeting.weekNumber);
  const deliverables = await listDeliverablesDueInWeek(db, member.projectId, [meeting.weekNumber]);

  return (
    <ProjectShell currentPage="Revues">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href="/revues">← Revues</Link>

        <article className="task-panel">
          <p className="section-kicker">RENCONTRE N°{meeting.number} · S{meeting.weekNumber}</p>
          <h1 className="task-detail-title">{meeting.subject}</h1>
          <p className="task-muted">Rencontre prévue au plan de travail ; aucune date réelle n’est encore fixée.</p>

          <dl className="task-facts">
            <div><dt>Semaine</dt><dd>S{meeting.weekNumber}{planned ? ` · ${planned.title}` : ""}</dd></div>
            <div><dt>Résultat à présenter (plan)</dt><dd>{planned?.deliverable ?? "—"}</dd></div>
          </dl>

          <div className="task-description">
            <p className="pm-subtitle">Livrables suivis à échéance en S{meeting.weekNumber}</p>
            {deliverables.length ? (
              <ul className="requirement-linked">
                {deliverables.map((d) => <li key={d.id}><DeliverableStatusChip status={d.status} /><Link href={`/livrables/${d.id}`}>{d.title}</Link></li>)}
              </ul>
            ) : (
              <p className="task-muted">Aucun livrable suivi n’a cette semaine pour échéance.</p>
            )}
          </div>
        </article>

        <CommentThread projectId={member.projectId} target={{ kind: "milestone", id: meeting.id }} />

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
