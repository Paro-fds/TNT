import Link from "next/link";
import { CommentCount } from "@/components/comments/comment-thread";
import { DeliverableStatusChip } from "@/components/deliverables/deliverable-ui";
import { countCommentsBy } from "@/server/comments/comment-store";
import { ProjectDeliverableBrowser } from "@/components/project-deliverable-browser";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { TaskAvatars } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { listDeliverables } from "@/server/deliverables/deliverable-store";
import { canManageDeliverables, canOwnDeliverable, type DeliverableStatus, deliverableStatuses, deliverableStatusLabels } from "@/server/domain/deliverable-rules";
import { listProjectMembers, listRequirements } from "@/server/tasks/task-store";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function DeliverablesPage({ searchParams }: { searchParams: SearchParams }) {
  const member = await requireMember();
  const params = await searchParams;
  const view = one(params.vue) === "plan" ? "plan" : "suivis";
  const manager = canManageDeliverables(member.role);

  return (
    <ProjectShell currentPage="Livrables">
      <section className="deliverables-page">
        <div className="deliverables-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />RÉSULTATS ATTENDUS</p>
            <h1>Rendre visible<br/><span>chaque résultat.</span></h1>
            <p className="welcome-description">Les livrables suivis, leurs versions soumises et les décisions de l’encadreur, à côté des livrables prévus au plan.</p>
          </div>
          <div aria-hidden="true" className="deliverables-heading-art"><span className="deliverables-art-page"><i/><i/><i/></span><span className="deliverables-art-wave"/><span className="deliverables-art-check">✓</span></div>
        </div>

        <nav aria-label="Vues des livrables" className="task-tabs">
          <Link aria-current={view === "suivis" ? "page" : undefined} href="/livrables">Livrables suivis</Link>
          <Link aria-current={view === "plan" ? "page" : undefined} href="/livrables?vue=plan">Prévus au plan</Link>
          {manager ? <Link className="task-primary-button task-tabs-action" href="/livrables/nouveau">Nouveau livrable</Link> : null}
        </nav>

        {view === "plan" ? (
          <>
            <div className="tasks-source-note"><span className="tasks-note-mark">i</span><p>Livrables hebdomadaires du plan de travail, en lecture seule. {manager ? "« Suivre ce livrable » en fait un livrable suivi, prérempli à partir de la semaine." : "Le responsable du projet peut en faire des livrables suivis."}</p></div>
            <ProjectDeliverableBrowser canPromote={manager} />
          </>
        ) : (
          <Register memberId={member.memberId} params={params} projectId={member.projectId} />
        )}

        <PageFooter />
      </section>
    </ProjectShell>
  );
}

async function Register({ projectId, memberId, params }: { projectId: string; memberId: string; params: Awaited<SearchParams> }) {
  const db = getDb();
  const [deliverables, members, requirements, commentCounts] = await Promise.all([listDeliverables(db, projectId), listProjectMembers(db, projectId), listRequirements(db, projectId), countCommentsBy(db, projectId, "deliverable")]);
  const owners = members.filter((m) => canOwnDeliverable(m.role));

  const memberFilter = one(params.membre);
  const personId = memberFilter === "moi" ? memberId : memberFilter;
  const statusFilter = (deliverableStatuses as readonly string[]).includes(one(params.etat)) ? (one(params.etat) as DeliverableStatus) : null;
  const requirementFilter = requirements.some((r) => r.ref === one(params.exigence)) ? one(params.exigence) : "";

  const filtered = deliverables.filter(
    (d) =>
      (!personId || d.assignees.some((a) => a.id === personId)) &&
      (!statusFilter || d.status === statusFilter) &&
      (!requirementFilter || d.requirementRefs.includes(requirementFilter)),
  );
  const counts = Object.fromEntries(deliverableStatuses.map((s) => [s, deliverables.filter((d) => d.status === s).length])) as Record<DeliverableStatus, number>;
  const filtersActive = Boolean(memberFilter || statusFilter || requirementFilter);

  return (
    <>
      <section aria-label="Livrables par état" className="task-counters deliverable-counters">
        {deliverableStatuses.map((s) => (
          <Link aria-current={statusFilter === s ? "true" : undefined} className={`task-counter deliverable-counter-${s}`} href={statusFilter === s ? "/livrables" : `/livrables?etat=${s}`} key={s}>
            <strong>{counts[s]}</strong><span>{deliverableStatusLabels[s]}</span>
          </Link>
        ))}
      </section>

      <form action="/livrables" className="task-filters deliverable-register-filters">
        <label className="task-filter-field">
          <span>Responsable</span>
          <select defaultValue={memberFilter} name="membre">
            <option value="">Tous</option>
            <option value="moi">Mes livrables</option>
            {owners.map((m) => <option key={m.id} value={m.id}>{m.name}{m.planRef ? ` · ${m.planRef}` : ""}</option>)}
          </select>
        </label>
        <label className="task-filter-field">
          <span>Exigence</span>
          <select defaultValue={requirementFilter} name="exigence">
            <option value="">Toutes</option>
            {requirements.map((r) => <option key={r.id} value={r.ref}>{r.ref} · {r.title}</option>)}
          </select>
        </label>
        <label className="task-filter-field">
          <span>État</span>
          <select defaultValue={statusFilter ?? ""} name="etat">
            <option value="">Tous les états</option>
            {deliverableStatuses.map((s) => <option key={s} value={s}>{deliverableStatusLabels[s]}</option>)}
          </select>
        </label>
        <div className="task-filter-buttons">
          <button className="task-primary-button" type="submit">Filtrer</button>
          {filtersActive ? <Link className="task-clear-button" href="/livrables">Effacer</Link> : null}
        </div>
      </form>

      <div aria-live="polite" className="task-results-heading">
        <strong>{filtered.length} {filtered.length > 1 ? "livrables" : "livrable"}{filtersActive ? ` sur ${deliverables.length}` : ""}</strong>
        <span>Une exigence est satisfaite quand tous ses livrables liés sont approuvés par l’encadreur.</span>
      </div>

      {filtered.length ? (
        <ul className="deliverable-register">
          {filtered.map((d) => (
            <li key={d.id}>
              <span className="deliverable-week">{d.dueWeek ? `S${d.dueWeek}` : "—"}</span>
              <span>
                <Link className="task-register-title" href={`/livrables/${d.id}`}>{d.title}</Link>
                <span className="task-register-sub">{d.versionCount ? `${d.versionCount} ${d.versionCount > 1 ? "versions soumises" : "version soumise"}` : "Aucune version soumise"}</span>
              </span>
              <span className="task-register-meta"><CommentCount count={commentCounts.get(d.id)} />{d.requirementRefs.map((ref) => <span className="task-req-tag" key={ref}>{ref}</span>)}</span>
              <DeliverableStatusChip status={d.status} />
              <TaskAvatars emptyLabel="Non confié" people={d.assignees} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="task-empty-state">
          <span>⌕</span>
          {deliverables.length ? <strong>Aucun livrable ne correspond aux filtres</strong> : <strong>Aucun livrable suivi pour l’instant</strong>}
          <p>{deliverables.length ? "Modifiez ou effacez les filtres." : "Le responsable du projet crée les livrables suivis."}</p>
          {deliverables.length ? <Link href="/livrables">Effacer les filtres</Link> : <Link href="/livrables?vue=plan">Voir les livrables du plan</Link>}
        </div>
      )}
    </>
  );
}
