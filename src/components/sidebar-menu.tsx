"use client";

import { type ReactNode, useState } from "react";

/**
 * Contenu de la barre latérale. Sur grand écran, il est toujours affiché (le bouton est masqué) ;
 * sur petit écran, il s'ouvre avec le bouton « Menu » et se ferme au choix d'un lien ou avec Échap.
 */
export function SidebarMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="sidebar-menu"
      onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setOpen(false); }}
      onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
    >
      <button aria-controls="menu-principal" aria-expanded={open} className="sidebar-toggle" onClick={() => setOpen(!open)} type="button">
        <svg aria-hidden="true" fill="none" viewBox="0 0 24 24"><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
        {open ? "Fermer" : "Menu"}
      </button>
      <div className={`sidebar-panel${open ? " is-open" : ""}`} id="menu-principal">{children}</div>
    </div>
  );
}
