import type { ReactNode } from "react";
import Link from "next/link";
import { signOut } from "@/app/connexion/actions";
import { projectMembers } from "@/entities/project/model/team";
import { requireMember } from "@/server/auth/session";
import { roleLabels } from "@/server/domain/permissions";

type ProjectShellProps = {
  children: ReactNode;
  currentPage: string;
};

export function SignalMark() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 48 48">
      <path d="M24 31.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z" />
      <path d="M12.1 12.1a16.8 16.8 0 0 0 0 23.8M35.9 12.1a16.8 16.8 0 0 1 0 23.8" />
      <path d="M5.7 5.7a25.9 25.9 0 0 0 0 36.6M42.3 5.7a25.9 25.9 0 0 1 0 36.6" />
      <path d="M24 24h17" />
      <circle cx="42" cy="24" r="2.5" />
    </svg>
  );
}

export function SidebarIcon({ kind }: { kind: string }) {
  const paths: Record<string, ReactNode> = {
    overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
    plan: <><path d="M4 5.5h16M4 12h16M4 18.5h16"/><path d="M7 3.5v4M15 10v4M11 16.5v4"/></>,
    tasks: <><rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="m7.5 9 1.5 1.5L12 7.5M14 9h3M7.5 15l1.5 1.5 3-3M14 15h3"/></>,
    requirements: <><path d="M12 3.5 20.5 8v8L12 20.5 3.5 16V8L12 3.5Z"/><circle cx="12" cy="12" r="2.5"/><path d="m5 6.8 7 3.7 7-3.7M12 14.5v6"/></>,
    deliverables: <><path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v5h5M9 13h6M9 16.5h6"/></>,
    reviews: <><path d="M4 5.5h16v11H11l-4 4v-4H4z"/><path d="m8 11 2.5 2.5L16 8"/></>,
    documents: <><path d="M3.5 7V18.5a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9a1.5 1.5 0 0 0-1.5-1.5h-7L10 5H5a1.5 1.5 0 0 0-1.5 1.5Z"/><path d="M12 16.5v-5m-2.2 2.2L12 11.5l2.2 2.2"/></>,
    team: <><circle cx="9" cy="8" r="3"/><path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20zM16 5.5a3 3 0 0 1 0 5.8m1.5 3.1a5 5 0 0 1 3 4.6V20h-3"/></>,
    phases: <><circle cx="5" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h3a2 2 0 0 1 2 2v2M14 12h3a2 2 0 0 1 2 2v2"/></>,
    project: <><path d="M4 6.5 12 3l8 3.5v11L12 21l-8-3.5z"/><path d="m4 6.5 8 3.7 8-3.7M12 10.2V21m-4-6.8 2 1m6-1-2 1"/></>,
  };

  return (
    <svg aria-hidden="true" className="nav-icon" fill="none" viewBox="0 0 24 24">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">{paths[kind]}</g>
    </svg>
  );
}

const navigation = [
  { label: "Vue d’ensemble", href: "/", icon: "overview" },
  { label: "Fiche projet", href: "/projet", icon: "project" },
  { label: "Gestion de projet", href: "/gestion-projet", icon: "phases" },
  { label: "Équipe", href: "/equipe", icon: "team" },
  { label: "Planification", href: "/planification", icon: "plan" },
  { label: "Tâches", href: "/taches", icon: "tasks" },
  { label: "Exigences", href: "/exigences", icon: "requirements" },
  { label: "Livrables", href: "/livrables", icon: "deliverables" },
  { label: "Revues", href: "/revues", icon: "reviews" },
  { label: "Documents", href: "/documents", icon: "documents" },
];

/** Cadre des pages du projet : exige une personne connectée, membre du projet, à chaque rendu. */
export async function ProjectShell({ children, currentPage }: ProjectShellProps) {
  const member = await requireMember();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link aria-label="Suivi PFE TNT, accueil" className="brand" href="/">
          <span className="brand-mark"><SignalMark /></span>
          <span className="brand-copy"><strong>Suivi PFE</strong><small>Génie électronique</small></span>
        </Link>

        <div className="nav-caption">ESPACE PROJET</div>
        <nav aria-label="Navigation principale" className="main-nav">
          {navigation.map((item) => (
            <Link
              aria-current={currentPage === item.label ? "page" : undefined}
              className={`nav-link${currentPage === item.label ? " active" : ""}`}
              href={item.href}
              key={item.label}
            >
              <SidebarIcon kind={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-project">
          <div className="sidebar-project-icon"><SignalMark /></div>
          <p>Projet de migration TNT</p>
          <span>Port-au-Prince · ATSC</span>
        </div>
        <div className="sidebar-bottom"><span className="status-dot" /><span>Espace du groupe</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Projet</span><span className="crumb-separator">/</span><strong>{currentPage}</strong></div>
          <div className="topbar-right">
            <div aria-label={`Groupe de ${projectMembers.length} étudiants`} className="avatar-stack">{projectMembers.map((item) => <span key={item.role} title={item.name}>{item.initials}</span>)}</div>
            <div className="topbar-user">
              <span aria-hidden="true" className="topbar-user-avatar">{member.initials}</span>
              <span className="topbar-user-copy"><strong>{member.name}</strong><small>{roleLabels[member.role]}</small></span>
              <Link className="topbar-user-link" href="/changer-mot-de-passe">Mot de passe</Link>
              <form action={signOut}><button className="topbar-signout" type="submit">Se déconnecter</button></form>
            </div>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

export function PageFooter() {
  return <footer className="page-footer"><span>Projet de fin d’études · Génie Électronique</span><span>Université d’État d’Haïti <i/> Faculté des Sciences</span></footer>;
}
