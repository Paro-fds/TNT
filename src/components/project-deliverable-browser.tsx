"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { finalizationWeeks, projectWeeks } from "@/entities/planning/model/plan";

const deliverables = [
  ...projectWeeks.map((week) => ({
    id: `S${week.number}`,
    weekNumber: week.number as number | null,
    week: `S${week.number}`,
    title: week.deliverable,
    phase: "work" as const,
    step: week.title,
  })),
  ...finalizationWeeks.map((week) => ({
    id: week.weeks,
    weekNumber: null as number | null,
    week: week.weeks,
    title: week.detail,
    phase: "finalization" as const,
    step: week.title,
  })),
];

type DeliverablePhase = "all" | "work" | "finalization";

/** `canPromote` : le responsable peut faire d'un livrable hebdomadaire un livrable suivi. */
export function ProjectDeliverableBrowser({ canPromote = false }: { canPromote?: boolean }) {
  const [phase, setPhase] = useState<DeliverablePhase>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("fr");
    return deliverables.filter((deliverable) => {
      const phaseMatches = phase === "all" || deliverable.phase === phase;
      const textMatches = !normalizedSearch ||
        `${deliverable.week} ${deliverable.title} ${deliverable.step}`.toLocaleLowerCase("fr").includes(normalizedSearch);
      return phaseMatches && textMatches;
    });
  }, [phase, search]);

  return (
    <>
      <section aria-label="Filtres des livrables attendus" className="deliverable-filters">
        <label className="deliverable-filter-field">
          <span>Étape du calendrier</span>
          <select onChange={(event) => setPhase(event.target.value as DeliverablePhase)} value={phase}>
            <option value="all">Tout le calendrier</option>
            <option value="work">Travail principal · S1–S18</option>
            <option value="finalization">Marge et finalisation · S19–S24</option>
          </select>
        </label>
        <label className="deliverable-filter-field deliverable-search-field">
          <span>Rechercher</span>
          <input onChange={(event) => setSearch(event.target.value)} placeholder="Livrable, semaine ou étape…" type="search" value={search} />
        </label>
        <span aria-live="polite" className="deliverable-result-count">{filtered.length} résultats attendus</span>
      </section>

      {filtered.length > 0 ? (
        <div className="deliverable-list">
          {filtered.map((deliverable) => (
            <article className="deliverable-row" key={deliverable.id}>
              <span className={`deliverable-week ${deliverable.phase === "finalization" ? "deliverable-week-final" : ""}`}>{deliverable.week}</span>
              <div className="deliverable-row-main"><small>{deliverable.step}</small><strong>{deliverable.title}</strong></div>
              {canPromote && deliverable.weekNumber ? (
                <Link className="task-plan-create" href={`/livrables/nouveau?semaine=${deliverable.weekNumber}`}>Suivre ce livrable</Link>
              ) : (
                <span className="deliverable-plan-status"><i/>Attendu au plan</span>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="task-empty-state"><span>⌕</span><strong>Aucun livrable ne correspond</strong><p>Essayez une autre recherche ou changez l’étape sélectionnée.</p><button onClick={() => { setPhase("all"); setSearch(""); }} type="button">Effacer les filtres</button></div>
      )}
    </>
  );
}
