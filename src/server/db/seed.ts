/**
 * Initialisation idempotente des données du plan de travail (voir docs/09).
 * Relançable sans doublons. Ne crée aucun compte : le responsable les crée.
 *
 * Usage : npm run db:seed
 */
import { existsSync } from "node:fs";
import { eq, sql } from "drizzle-orm";
import { finalizationWeeks, projectWeeks } from "@/entities/planning/model/plan";
import { projectOverview } from "@/entities/project/model/overview";
import { projectRequirements } from "@/entities/requirements/model/requirements";
import { createDb } from "./client";
import {
  deliverable,
  deliverableRequirement,
  milestone,
  plannedResponsibility,
  project,
  requirement,
  requirementWeek,
  week,
} from "./schema";

/** « S3 » → 3 ; « S19–S20 » → [19, 20]. */
const weekNumber = (label: string) => Number(label.replace(/^S/, ""));
function weekRange(label: string): number[] {
  const [start, end = start] = label.split(/[–-]/).map(weekNumber);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

async function seed() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { db, pool } = createDb();
  try {
    await db.transaction(async (tx) => {
      const [existing] = await tx.select({ id: project.id }).from(project).limit(1);
      const projectId =
        existing?.id ??
        (await tx.insert(project).values({ title: projectOverview.title, summary: projectOverview.summary }).returning({ id: project.id }))[0].id;

      // Semaines S1–S24.
      const weeks = [
        ...projectWeeks.map((item) => ({ number: item.number, title: item.title, kind: "travail" as const, plannedDeliverable: item.deliverable })),
        ...finalizationWeeks.flatMap((item) =>
          weekRange(item.weeks).map((number) => ({ number, title: item.title, kind: "marge" as const, plannedDeliverable: item.detail })),
        ),
      ];
      await tx
        .insert(week)
        .values(weeks.map((item) => ({ projectId, ...item })))
        .onConflictDoUpdate({
          target: [week.projectId, week.number],
          set: { title: sql`excluded.title`, kind: sql`excluded.kind`, plannedDeliverable: sql`excluded.planned_deliverable` },
        });

      // Responsabilités planifiées S1–S18 (référence, pas des tâches).
      await tx
        .insert(plannedResponsibility)
        .values(projectWeeks.flatMap((item) => item.tasks.map((task) => ({ projectId, weekNumber: item.number, planRef: task.role, description: task.task }))))
        .onConflictDoUpdate({
          target: [plannedResponsibility.projectId, plannedResponsibility.weekNumber, plannedResponsibility.planRef],
          set: { description: sql`excluded.description` },
        });

      // Jalons de validation.
      const milestones = projectWeeks.filter((item) => item.milestone);
      await tx
        .insert(milestone)
        .values(milestones.map((item, index) => ({ projectId, weekNumber: item.number, number: index + 1, subject: item.milestone! })))
        .onConflictDoUpdate({ target: [milestone.projectId, milestone.weekNumber], set: { subject: sql`excluded.subject` } });

      // Exigences E1–E9, leurs semaines et leur livrable principal.
      for (const [index, item] of projectRequirements.entries()) {
        const [row] = await tx
          .insert(requirement)
          .values({ projectId, ref: item.ref, title: item.title, description: item.description, sortOrder: index + 1 })
          .onConflictDoUpdate({
            target: [requirement.projectId, requirement.ref],
            set: { title: item.title, description: item.description, sortOrder: index + 1 },
          })
          .returning({ id: requirement.id });

        const principalWeeks = item.weeks.map(weekNumber);
        await tx
          .insert(requirementWeek)
          .values([
            ...principalWeeks.map((number) => ({ requirementId: row.id, weekNumber: number, kind: "principale" as const })),
            ...(item.relatedWeeks ?? []).map((label) => ({ requirementId: row.id, weekNumber: weekNumber(label), kind: "connexe" as const })),
          ])
          .onConflictDoNothing();

        const linked = await tx.select().from(deliverableRequirement).where(eq(deliverableRequirement.requirementId, row.id)).limit(1);
        if (linked.length === 0) {
          const [created] = await tx
            .insert(deliverable)
            .values({ projectId, title: item.deliverable, dueWeek: Math.max(...principalWeeks) })
            .returning({ id: deliverable.id });
          await tx.insert(deliverableRequirement).values({ deliverableId: created.id, requirementId: row.id });
        }
      }
    });
    console.log("Initialisation terminée.");
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
