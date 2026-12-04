import type { ReactNode } from "react";
import { SignalMark } from "@/components/project-shell";

/** Mise en page commune aux écrans d'accès (hors navigation du projet). */
export function AuthLayout({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><SignalMark /></span><span className="brand-copy"><strong>Suivi PFE</strong><small>Génie électronique</small></span></div>
        <p className="eyebrow"><span className="eyebrow-line" />{eyebrow}</p>
        <h1 className="auth-title">{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
      </section>
      <p className="auth-footer">Projet de fin d’études · Université d’État d’Haïti</p>
    </main>
  );
}
