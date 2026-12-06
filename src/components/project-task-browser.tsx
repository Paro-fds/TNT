"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { projectWeeks } from "@/entities/planning/model/plan";
import { projectMembers } from "@/entities/project/model/team";
import { formatRequirementRefs } from "@/entities/requirements/model/requirements";

const plannedTasks = projectWeeks.flatMap((week) =>
  week.tasks.map((member) => ({
    ...member,
    weekNumber: week.number,
    weekTitle: week.title,
    requirements: week.requirements,
    requirementsLabel: formatRequirementRefs(week.requirements),
    deliverable: week.deliverable,
  })),
);

const roleOptions = projectMembers.map((member) => ({ value: member.role, name: member.name }));

/** Lien d'une responsabilité du plan vers les tâches réelles, indexé par `semaine-Rn`. */
export type PlanLink = { createHref?: string; taskCount: number };

export function ProjectTaskBrowser({ planLinks = {} }: { planLinks?: Record<string, PlanLink> }) {
  const [memberFilter, setMemberFilter] = useState("");
  const [weekFilter, setWeekFilter] = useState("");
  const [search, setSearch] = useState("");

  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("fr");
    return plannedTasks.filter((task) => {
      const memberMatches = !memberFilter || task.role === memberFilter;
      const weekMatches = !weekFilter || task.weekNumber === Number(weekFilter);
      const textMatches = !normalizedSearch || [task.task, task.name, task.weekTitle, task.requirementsLabel, ...task.requirements]
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(normalizedSearch);
      return memberMatches && weekMatches && textMatches;
    });
  }, [memberFilter, weekFilter, search]);

  const weekGroups = useMemo(() => {
    const groups = new Map<number, typeof filteredTasks>();
    for (const task of filteredTasks) {
      const group = groups.get(task.weekNumber) ?? [];
      group.push(task);
      groups.set(task.weekNumber, group);
    }
    return Array.from(groups.entries());
  }, [filteredTasks]);

  function clearFilters() {
    setMemberFilter("");
    setWeekFilter("");
    setSearch("");
  }

  return (
    <>
      <section aria-label="Filtres des responsabilités" className="task-filters">
        <label className="task-filter-field">
          <span>Membre</span>
          <select onChange={(event) => setMemberFilter(event.target.value)} value={memberFilter}>
            <option value="">Tous les membres</option>
            {roleOptions.map((member) => <option key={member.value} value={member.value}>{member.name}</option>)}
          </select>
        </label>
        <label className="task-filter-field">
          <span>Semaine</span>
          <select onChange={(event) => setWeekFilter(event.target.value)} value={weekFilter}>
            <option value="">Toutes les semaines</option>
            {projectWeeks.map((week) => <option key={week.number} value={week.number}>S{week.number} · {week.title}</option>)}
          </select>
        </label>
        <label className="task-filter-field task-search-field">
          <span>Rechercher</span>
          <input onChange={(event) => setSearch(event.target.value)} placeholder="Responsabilité, membre, exigence…" type="search" value={search} />
        </label>
        <button className="task-clear-button" disabled={!memberFilter && !weekFilter && !search} onClick={clearFilters} type="button">Effacer</button>
      </section>

      <div aria-live="polite" className="task-results-heading">
        <strong>{filteredTasks.length} responsabilités planifiées</strong>
        <span>Les statuts de progression ne sont pas définis par le plan source.</span>
      </div>

      {weekGroups.length > 0 ? (
        <div className="task-week-list">
          {weekGroups.map(([weekNumber, tasks]) => {
            const week = projectWeeks.find((item) => item.number === weekNumber);
            if (!week) return null;
            return (
              <details className="task-week-group" key={weekNumber} open={weekNumber === weekGroups[0][0]}>
                <summary className="task-week-summary">
                  <span className="task-week-number">S{weekNumber}</span>
                  <span className="task-week-title"><strong>{week.title}</strong><small>{formatRequirementRefs(week.requirements)}</small></span>
                  <span className="task-week-count">{tasks.length} {tasks.length === 1 ? "responsabilité" : "responsabilités"}</span>
                  <span aria-hidden="true" className="planning-expand">+</span>
                </summary>
                <div className="task-week-rows">
                  {tasks.map((task) => (
                    <article className="task-assignment-row" key={`${task.role}-${task.weekNumber}`}>
                      <span className={`role-badge role-${task.role.toLowerCase()}`}>{task.role}</span>
                      <div className="task-assignment-owner"><strong>{task.name}</strong><small>{task.domain}</small></div>
                      <p>{task.task}</p>
                      <PlanLinkCell link={planLinks[`${task.weekNumber}-${task.role}`]} />
                    </article>
                  ))}
                  <div className="task-week-deliverable"><span>LIVRABLE DE LA SEMAINE</span><strong>{week.deliverable}</strong></div>
                </div>
              </details>
            );
          })}
        </div>
      ) : (
        <div className="task-empty-state"><span>⌕</span><strong>Aucune responsabilité ne correspond</strong><p>Modifiez les filtres ou effacez votre recherche.</p><button onClick={clearFilters} type="button">Réinitialiser les filtres</button></div>
      )}
    </>
  );
}

function PlanLinkCell({ link }: { link?: PlanLink }) {
  if (!link) return <span className="task-plan-label">Planifiée</span>;
  return (
    <span className="task-plan-links">
      {link.taskCount ? <span className="task-plan-label">{link.taskCount} {link.taskCount > 1 ? "tâches créées" : "tâche créée"}</span> : <span className="task-plan-label">Planifiée</span>}
      {link.createHref ? <Link className="task-plan-create" href={link.createHref}>Créer la tâche</Link> : null}
    </span>
  );
}
