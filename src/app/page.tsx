import Link from "next/link";
import { milestoneWeeks } from "@/entities/planning/model/plan";
import { ProjectProgressVisual } from "@/components/project-progress-visual";
import { PageFooter, ProjectShell, SidebarIcon, SignalMark } from "@/components/project-shell";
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

export default function Home() {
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

          <section aria-label="Repères du projet" className="metric-grid">
            <article className="metric-card">
              <div className="metric-top"><span className="metric-icon icon-teal"><SidebarIcon kind="plan"/></span><span className="metric-kicker">CALENDRIER</span></div>
              <div className="metric-value">24 <small>semaines</small></div>
              <p><strong>18</strong> de travail <span className="metric-dot">·</span> <strong>6</strong> de finalisation</p>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-icon icon-blue"><SidebarIcon kind="requirements"/></span><span className="metric-kicker">OBJECTIFS</span></div>
              <div className="metric-value">09 <small>exigences</small></div>
              <p>De l’inventaire à la transition</p>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-icon icon-amber"><SidebarIcon kind="reviews"/></span><span className="metric-kicker">VALIDATIONS</span></div>
              <div className="metric-value">{String(milestoneWeeks.length).padStart(2, "0")} <small>rencontres</small></div>
              <p>Avec l’encadreur aux semaines clés</p>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-icon icon-violet"><SidebarIcon kind="tasks"/></span><span className="metric-kicker">ÉQUIPE</span></div>
              <div className="metric-value">04 <small>étudiants</small></div>
              <p>Des responsabilités complémentaires</p>
            </article>
          </section>

          <ProjectProgressVisual />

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
