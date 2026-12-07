/**
 * Données du tableau de bord : avancement réel (exigences satisfaites / 9, calculé à partir des livrables),
 * compteurs, et éléments à traiter selon le rôle.
 * Sans semaine courante ni retard tant que la date de démarrage n'est pas connue : tri par semaine S1 → S24.
 */
import type { Database } from "@/server/db/client";
import { listDeliverables, listRequirementProgress, listReviewQueue } from "@/server/deliverables/deliverable-store";
import { progressPercent } from "@/server/domain/deliverable-rules";
import type { MemberRole } from "@/server/domain/permissions";
import { listTasks } from "@/server/tasks/task-store";

export type ActionItem = {
  href: string;
  title: string;
  week: number | null;
  kind: "tache" | "livrable";
  status: string;
  note?: string;
};

export type ActionGroup = { title: string; empty: string; items: ActionItem[] };

const byWeek = (a: { week: number | null }, b: { week: number | null }) => (a.week ?? 99) - (b.week ?? 99);

export async function getDashboard(db: Database, viewer: { projectId: string; memberId: string; role: MemberRole }) {
  const [progress, tasks, deliverables, queue] = await Promise.all([
    listRequirementProgress(db, viewer.projectId),
    listTasks(db, viewer.projectId),
    listDeliverables(db, viewer.projectId),
    listReviewQueue(db, viewer.projectId),
  ]);

  const satisfied = progress.filter((p) => p.satisfied).length;
  const total = progress.length;

  const taskItem = (t: (typeof tasks)[number], note?: string): ActionItem => ({ href: `/taches/${t.id}`, title: t.title, week: t.weekNumber, kind: "tache", status: t.status, note });
  const deliverableItem = (d: (typeof deliverables)[number], note?: string): ActionItem => ({ href: `/livrables/${d.id}`, title: d.title, week: d.dueWeek, kind: "livrable", status: d.status, note });

  let groups: ActionGroup[];
  if (viewer.role === "responsable") {
    groups = [
      { title: "Tâches à approuver", empty: "Aucune tâche en révision.", items: tasks.filter((t) => t.status === "en_revision").map((t) => taskItem(t)).sort(byWeek) },
      { title: "Tâches bloquées", empty: "Aucune tâche bloquée.", items: tasks.filter((t) => t.status === "bloquee").map((t) => taskItem(t)).sort(byWeek) },
      { title: "Livrables rejetés à rouvrir", empty: "Aucun livrable rejeté.", items: deliverables.filter((d) => d.status === "rejete").map((d) => deliverableItem(d)).sort(byWeek) },
    ];
  } else if (viewer.role === "encadreur") {
    groups = [
      {
        title: "Versions à examiner",
        empty: "Aucune version n’attend votre revue.",
        items: queue.map((q) => ({ href: `/livrables/${q.id}`, title: q.title, week: q.dueWeek, kind: "livrable" as const, status: "soumis", note: q.latest ? `Version ${q.latest.version} · ${q.latest.authorName}` : undefined })),
      },
    ];
  } else {
    const mine = tasks.filter((t) => t.status !== "terminee" && t.assignees.some((a) => a.id === viewer.memberId));
    groups = [
      {
        title: "Mes tâches en cours",
        empty: "Aucune tâche ouverte ne vous est affectée.",
        items: mine.map((t) => taskItem(t, t.status === "a_faire" && t.openDependencyCount ? `En attente de ${t.openDependencyCount} tâche${t.openDependencyCount > 1 ? "s" : ""}` : undefined)).sort(byWeek),
      },
      {
        title: "Mes livrables à soumettre",
        empty: "Aucun livrable en cours ne vous est confié.",
        items: deliverables.filter((d) => d.status === "en_cours" && d.assignees.some((a) => a.id === viewer.memberId)).map((d) => deliverableItem(d, d.versionCount ? "Corrections demandées ou rouvert" : undefined)).sort(byWeek),
      },
    ];
  }

  return {
    progress: progress.map((p) => ({ ref: p.ref, state: p.state })),
    satisfied,
    total,
    percent: progressPercent(satisfied, total),
    counts: {
      tasks: tasks.length,
      tasksDone: tasks.filter((t) => t.status === "terminee").length,
      tasksBlocked: tasks.filter((t) => t.status === "bloquee").length,
      deliverables: deliverables.length,
      deliverablesApproved: deliverables.filter((d) => d.status === "approuve").length,
      pendingReviews: queue.length,
    },
    groups,
  };
}
