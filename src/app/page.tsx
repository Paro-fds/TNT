import Link from "next/link";
import { milestoneWeeks } from "@/entities/planning/model/plan";
import { ProjectProgressVisual } from "@/components/project-progress-visual";
import { PageFooter, ProjectShell, SidebarIcon, SignalMark } from "@/components/project-shell";
import { DeliverableStatusChip } from "@/components/deliverables/deliverable-ui";
import { TaskStatusChip } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getDashboard } from "@/server/dashboard/dashboard-store";
import type { DeliverableStatus } from "@/server/domain/deliverable-rules";
import type { TaskStatus } from "@/server/domain/task-rules";
import {
  DeliverablesIllustration,
  MilestonesIllustration,
  ProjectIllustration,
  RequirementsIllustration,
  ReviewsIllustration,
  TasksIllustration,
  TimelineIllustration,
} from "@/components/illustrations";

const sections = [
  {
    number: "01",
    title: "Planification",
    detail: "Les 24 semaines et les jalons du projet",
    href: "/planification",
    illustration: <TimelineIllustration />,
  },
  {
    number: "02",
    title: "Tâches",
    detail: "Le travail réparti entre les membres",
    href: "/taches",
    illustration: <TasksIllustration />,
  },
  {
    number: "03",
    title: "Exigences",
    detail: "Les neuf objectifs à couvrir",
    href: "/exigences",
    illustration: <RequirementsIllustration />,
  },
  {
    number: "04",
    title: "Livrables",
    detail: "Les résultats attendus du projet",
    href: "/livrables",
    illustration: <DeliverablesIllustration />,
  },
  {
    number: "05",
    title: "Revues",
    detail: "Les validations avec l’encadreur",
    href: "/revues",
    illustration: <ReviewsIllustration />,
  },
];

const weeks = Array.from({ length: 24 }, (_, index) => index + 1);

export default async function Home() {
  const member = await requireMember();
  const dashboard = await getDashboard(getDb(), { projectId: member.projectId, memberId: member.memberId, role: member.role });
  const { counts } = dashboard;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <ProjectShell currentPage="Vue d’ensemble">
      <section id="accueil">
          <section className="welcome-row">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" />PROJET DE FIN D’ÉTUDES</p>
              <h1>Du signal analogique<br/><span>au réseau numérique.</span></h1>
              <p className="welcome-description">Un espace commun pour organiser les étapes, coordonner le travail et suivre la migration vers la TNT.</p>
              <div className="hero-meta">
                <span><i className="meta-point" />Filière Génie Électronique</span>
                <span className="meta-divider" />
                <span>Université d’État d’Haïti</span>
              </div>
            </div>
            <div aria-label="Illustration : les ondes radio deviennent un réseau de transmission numérique" className="hero-art" role="img">
              <ProjectIllustration />
              <div className="art-label label-analog"><span />DIFFUSION</div>
              <div className="art-label label-digital">RÉSEAU <b>ATSC</b></div>
              <div className="art-coordinate">PORT-AU-PRINCE<br/>HAÏTI</div>
            </div>
          </section>

          <section aria-label="Chiffres du projet" className="metric-grid">
            <Link className="metric-card" href="/exigences">
              <div className="metric-top"><span className="metric-icon icon-blue"><SidebarIcon kind="requirements"/></span><span className="metric-kicker">AVANCEMENT</span></div>
              <div className="metric-value">{dashboard.satisfied}/{dashboard.total} <small>exigences</small></div>
              <p><strong>{dashboard.percent} %</strong> satisfaites, d’après les livrables approuvés</p>
            </Link>
            <Link className="metric-card" href="/taches">
              <div className="metric-top"><span className="metric-icon icon-violet"><SidebarIcon kind="tasks"/></span><span className="metric-kicker">TÂCHES</span></div>
              <div className="metric-value">{pad(counts.tasksDone)} <small>/ {counts.tasks} terminées</small></div>
              <p>{counts.tasksBlocked ? <><strong>{counts.tasksBlocked}</strong> bloquée{counts.tasksBlocked > 1 ? "s" : ""}</> : "Aucune tâche bloquée"}</p>
            </Link>
            <Link className="metric-card" href="/livrables">
              <div className="metric-top"><span className="metric-icon icon-teal"><SidebarIcon kind="deliverables"/></span><span className="metric-kicker">LIVRABLES</span></div>
              <div className="metric-value">{pad(counts.deliverablesApproved)} <small>/ {counts.deliverables} approuvés</small></div>
              <p>L’approbation de l’encadreur est définitive</p>
            </Link>
            <Link className="metric-card" href="/revues">
              <div className="metric-top"><span className="metric-icon icon-amber"><SidebarIcon kind="reviews"/></span><span className="metric-kicker">REVUES</span></div>
              <div className="metric-value">{pad(counts.pendingReviews)} <small>{counts.pendingReviews > 1 ? "versions à examiner" : "version à examiner"}</small></div>
              <p><strong>{milestoneWeeks.length}</strong> rencontres prévues au plan</p>
            </Link>
          </section>

          <ProjectProgressVisual nodes={dashboard.progress} percent={dashboard.percent} satisfied={dashboard.satisfied} total={dashboard.total} />

          <section aria-labelledby="a-faire" className="panel dashboard-actions">
            <div className="panel-heading">
              <div><p className="section-kicker">{member.role === "responsable" ? "RESPONSABLE DU PROJET" : member.role === "encadreur" ? "ENCADREUR" : "MEMBRE DU GROUPE"}</p><h2 id="a-faire">À faire pour vous</h2></div>
              <span className="relative-badge"><span/>Tri par semaine</span>
            </div>
            <div className="dashboard-action-groups">
              {dashboard.groups.map((group) => (
                <div className="dashboard-action-group" key={group.title}>
                  <h3>{group.title} <span>{group.items.length}</span></h3>
                  {group.items.length ? (
                    <ul>
                      {group.items.slice(0, 6).map((item) => (
                        <li key={item.href}>
                          <span className="dashboard-action-week">{item.week ? `S${item.week}` : "—"}</span>
                          <span className="dashboard-action-main">
                            <Link href={item.href}>{item.title}</Link>
                            {item.note ? <small>{item.note}</small> : null}
                          </span>
                          {item.kind === "tache" ? <TaskStatusChip status={item.status as TaskStatus} /> : <DeliverableStatusChip status={item.status as DeliverableStatus} />}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="task-muted">{group.empty}</p>
                  )}
                  {group.items.length > 6 ? <p className="task-muted">et {group.items.length - 6} de plus…</p> : null}
                </div>
              ))}
            </div>
          </section>

          <section className="content-grid">
            <article className="panel timeline-panel" id="planification">
              <div className="panel-heading">
                <div><p className="section-kicker">VUE DU PARCOURS</p><h2>La trajectoire du projet</h2></div>
                <span className="relative-badge"><span/>Semaines relatives</span>
              </div>
              <div className="timeline-legend"><span><i className="legend-work"/>Travail principal</span><span><i className="legend-margin"/>Marge et finalisation</span></div>
              <div aria-label="Semaines 1 à 18 : travail principal. Semaines 19 à 24 : marge et finalisation." className="week-track">
                {weeks.map((week) => <div className={`week-cell ${week <= 18 ? "week-work" : "week-margin"}`} key={week}><span>S{week}</span></div>)}
              </div>
              <div className="timeline-caption"><span>S1 — S18 · TRAVAIL PRINCIPAL</span><span>S19 — S24 · MARGE</span></div>
              <div className="milestone-row">
                <div className="milestone-copy"><span className="milestone-icon"><MilestonesIllustration /></span><div><strong>Points de validation</strong><small>Les échanges avec l’encadreur jalonnent les décisions du groupe.</small></div></div>
                <div className="milestone-pills">{milestoneWeeks.map((week) => <span key={week}>S{week}</span>)}</div>
              </div>
            </article>

            <aside className="panel project-note">
              <div className="note-mark"><SignalMark /></div>
              <p className="section-kicker">LE PROJET</p>
              <h2>Connecter les stations à l’ère numérique.</h2>
              <p className="note-description">Étudier un plan de migration réaliste des stations analogiques vers la télévision numérique terrestre, adapté au contexte de Port-au-Prince.</p>
              <div className="note-footer"><span className="note-chip">NTSC</span><span className="note-arrow">→</span><span className="note-chip note-chip-active">TNT · ATSC</span></div>
            </aside>
          </section>

          <section className="sections-area">
            <div className="section-title-row"><div><p className="section-kicker">VOTRE ESPACE DE TRAVAIL</p><h2>Explorer le projet</h2></div><span className="section-hint">Les espaces du groupe</span></div>
            <div className="section-grid">
              {sections.map((section) => (
                <Link className="section-card" href={section.href} key={section.number}>
                  <div className="section-card-top"><span>{section.number} / ESPACE</span><span className="card-arrow">↗</span></div>
                  <div className="section-illustration">{section.illustration}</div>
                  <div className="section-card-copy"><h3>{section.title}</h3><p>{section.detail}</p></div>
                </Link>
              ))}
            </div>
          </section>

          <PageFooter />
      </section>
    </ProjectShell>
  );
}
