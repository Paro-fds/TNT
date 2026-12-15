/**
 * Schéma PostgreSQL (Drizzle) — voir docs/09-proposition-schema-donnees.md.
 *
 * Les permissions et les transitions d'état sont appliquées par les cas d'usage
 * côté serveur ; la base garantit l'intégrité référentielle et les invariants simples.
 * L'état « satisfaite » d'une exigence n'est pas stocké : il est calculé à partir
 * des livrables liés.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

/* -------------------------------------------------------------------------- */
/* Authentification (tables attendues par Better Auth)                         */
/* -------------------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** Vrai à la création par le responsable : changement imposé à la première connexion. */
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

/* -------------------------------------------------------------------------- */
/* Énumérations métier                                                         */
/* -------------------------------------------------------------------------- */

export const memberRole = pgEnum("member_role", ["responsable", "membre", "encadreur"]);
export const weekKind = pgEnum("week_kind", ["travail", "marge"]);
export const requirementWeekKind = pgEnum("requirement_week_kind", ["principale", "connexe"]);
export const taskStatus = pgEnum("task_status", ["a_faire", "en_cours", "en_revision", "terminee", "bloquee"]);
export const taskPriority = pgEnum("task_priority", ["basse", "normale", "haute"]);
export const deliverableStatus = pgEnum("deliverable_status", ["en_cours", "soumis", "approuve", "rejete"]);
export const reviewDecision = pgEnum("review_decision", ["approuve", "corrections_demandees", "rejete"]);
export const documentCategory = pgEnum("document_category", ["sources", "donnees", "comptes_rendus", "travail", "autre"]);

/* -------------------------------------------------------------------------- */
/* Projet, participations, exigences et calendrier                            */
/* -------------------------------------------------------------------------- */

export const project = pgTable("project", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  /** Vide tant que le groupe n'a pas communiqué la date de démarrage. */
  startDate: date("start_date"),
  createdAt: createdAt(),
});

export const projectMember = pgTable(
  "project_member",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    role: memberRole("role").notNull(),
    /** Référence R1–R4 du plan de travail, pour relier un membre à ses responsabilités planifiées. */
    planRef: text("plan_ref"),
    initials: text("initials").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("project_member_user_unique").on(t.projectId, t.userId),
    uniqueIndex("project_member_plan_ref_unique").on(t.projectId, t.planRef).where(sql`${t.planRef} is not null`),
    uniqueIndex("project_single_responsable").on(t.projectId).where(sql`${t.role} = 'responsable'`),
  ],
);

export const week = pgTable(
  "week",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    kind: weekKind("kind").notNull(),
    /** Livrable prévu par le plan pour la semaine (information, sans soumission). */
    plannedDeliverable: text("planned_deliverable"),
  },
  (t) => [
    primaryKey({ columns: [t.projectId, t.number] }),
    check("week_number_range", sql`${t.number} between 1 and 24`),
  ],
);

/** Clé étrangère composite (projet, semaine) vers `week`. */
const weekReference = (name: string, projectId: AnyPgColumn, weekNumber: AnyPgColumn) =>
  foreignKey({ name, columns: [projectId, weekNumber], foreignColumns: [week.projectId, week.number] });

export const requirement = pgTable(
  "requirement",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    ref: text("ref").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    sortOrder: integer("sort_order").notNull(),
  },
  (t) => [unique("requirement_ref_unique").on(t.projectId, t.ref)],
);

export const requirementWeek = pgTable(
  "requirement_week",
  {
    requirementId: uuid("requirement_id")
      .notNull()
      .references(() => requirement.id, { onDelete: "cascade" }),
    weekNumber: integer("week_number").notNull(),
    kind: requirementWeekKind("kind").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.requirementId, t.weekNumber] }),
    check("requirement_week_range", sql`${t.weekNumber} between 1 and 24`),
  ],
);

export const plannedResponsibility = pgTable(
  "planned_responsibility",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").notNull(),
    weekNumber: integer("week_number").notNull(),
    planRef: text("plan_ref").notNull(),
    description: text("description").notNull(),
  },
  (t) => [
    weekReference("planned_responsibility_week_fk", t.projectId, t.weekNumber).onDelete("cascade"),
    unique("planned_responsibility_unique").on(t.projectId, t.weekNumber, t.planRef),
  ],
);

export const activity = pgTable(
  "activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").notNull(),
    weekNumber: integer("week_number").notNull(),
    title: text("title").notNull(),
    createdAt: createdAt(),
  },
  (t) => [weekReference("activity_week_fk", t.projectId, t.weekNumber).onDelete("cascade")],
);

export const milestone = pgTable(
  "milestone",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").notNull(),
    weekNumber: integer("week_number").notNull(),
    number: integer("number").notNull(),
    subject: text("subject").notNull(),
  },
  (t) => [
    weekReference("milestone_week_fk", t.projectId, t.weekNumber).onDelete("restrict"),
    unique("milestone_week_unique").on(t.projectId, t.weekNumber),
    unique("milestone_number_unique").on(t.projectId, t.number),
  ],
);

/* -------------------------------------------------------------------------- */
/* Tâches                                                                      */
/* -------------------------------------------------------------------------- */

export const task = pgTable(
  "task",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").notNull(),
    weekNumber: integer("week_number").notNull(),
    activityId: uuid("activity_id").references(() => activity.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description"),
    status: taskStatus("status").notNull().default("a_faire"),
    /** État à rétablir au déblocage ; renseigné seulement quand la tâche est bloquée. */
    blockedFromStatus: taskStatus("blocked_from_status"),
    priority: taskPriority("priority").notNull().default("normale"),
    dueWeek: integer("due_week"),
    /** Durée estimée, en heures. */
    estimatedHours: numeric("estimated_hours", { precision: 5, scale: 1 }),
    plannedResponsibilityId: uuid("planned_responsibility_id").references(() => plannedResponsibility.id, { onDelete: "set null" }),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => projectMember.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    weekReference("task_week_fk", t.projectId, t.weekNumber).onDelete("restrict"),
    index("task_project_week_idx").on(t.projectId, t.weekNumber),
    index("task_status_idx").on(t.status),
    check("task_due_week_range", sql`${t.dueWeek} is null or ${t.dueWeek} between 1 and 24`),
    check("task_estimated_hours_positive", sql`${t.estimatedHours} is null or ${t.estimatedHours} > 0`),
    check(
      "task_blocked_consistency",
      sql`(${t.status} = 'bloquee') = (${t.blockedFromStatus} is not null) and ${t.blockedFromStatus} is distinct from 'bloquee'`,
    ),
  ],
);

export const taskAssignment = pgTable(
  "task_assignment",
  {
    taskId: uuid("task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => projectMember.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.memberId] }), index("task_assignment_member_idx").on(t.memberId)],
);

export const taskDependency = pgTable(
  "task_dependency",
  {
    taskId: uuid("task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
    dependsOnTaskId: uuid("depends_on_task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.taskId, t.dependsOnTaskId] }),
    check("task_dependency_not_self", sql`${t.taskId} <> ${t.dependsOnTaskId}`),
  ],
);

export const taskRequirement = pgTable(
  "task_requirement",
  {
    taskId: uuid("task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
    requirementId: uuid("requirement_id")
      .notNull()
      .references(() => requirement.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.requirementId] })],
);

/* -------------------------------------------------------------------------- */
/* Livrables, soumissions et revues                                            */
/* -------------------------------------------------------------------------- */

export const deliverable = pgTable(
  "deliverable",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    dueWeek: integer("due_week"),
    status: deliverableStatus("status").notNull().default("en_cours"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check("deliverable_due_week_range", sql`${t.dueWeek} is null or ${t.dueWeek} between 1 and 24`)],
);

export const deliverableAssignment = pgTable(
  "deliverable_assignment",
  {
    deliverableId: uuid("deliverable_id")
      .notNull()
      .references(() => deliverable.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => projectMember.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.deliverableId, t.memberId] })],
);

export const deliverableRequirement = pgTable(
  "deliverable_requirement",
  {
    deliverableId: uuid("deliverable_id")
      .notNull()
      .references(() => deliverable.id, { onDelete: "cascade" }),
    requirementId: uuid("requirement_id")
      .notNull()
      .references(() => requirement.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.deliverableId, t.requirementId] }),
    index("deliverable_requirement_requirement_idx").on(t.requirementId),
  ],
);

export const submission = pgTable(
  "submission",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    deliverableId: uuid("deliverable_id")
      .notNull()
      .references(() => deliverable.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => projectMember.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    comment: text("comment").notNull(),
    externalUrl: text("external_url"),
    createdAt: createdAt(),
  },
  (t) => [
    unique("submission_version_unique").on(t.deliverableId, t.version),
    check("submission_version_positive", sql`${t.version} > 0`),
  ],
);

export const review = pgTable("review", {
  id: uuid("id").primaryKey().defaultRandom(),
  submissionId: uuid("submission_id")
    .notNull()
    .unique()
    .references(() => submission.id, { onDelete: "restrict" }),
  reviewerId: uuid("reviewer_id")
    .notNull()
    .references(() => projectMember.id, { onDelete: "restrict" }),
  decision: reviewDecision("decision").notNull(),
  comment: text("comment").notNull(),
  createdAt: createdAt(),
});

/**
 * Fichier joint à une version de livrable. Le contenu est dans Vercel Blob (espace privé) ;
 * la base ne garde que la fiche. Créé avec la version, jamais modifié ni supprimé.
 */
export const fileAttachment = pgTable(
  "file_attachment",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    submissionId: uuid("submission_id")
      .notNull()
      .references(() => submission.id, { onDelete: "restrict" }),
    /** Chemin dans l'espace Blob, unique : livrables/<id du livrable>/<nom>-<suffixe>.<ext>. */
    pathname: text("pathname").notNull().unique(),
    /** Nom d'origine affiché. */
    name: text("name").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check("file_attachment_size_positive", sql`${t.sizeBytes} > 0`),
    index("file_attachment_submission_idx").on(t.submissionId),
    index("file_attachment_project_idx").on(t.projectId),
  ],
);

/* -------------------------------------------------------------------------- */
/* Espace Documents                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Document partagé de l'espace Documents. Le fichier est dans Vercel Blob (espace privé) ; la base garde la fiche.
 * L'auteur ou le responsable corrige les informations ou supprime le document (fichier effacé du stockage).
 */
export const projectDocument = pgTable(
  "document",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => projectMember.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description"),
    category: documentCategory("category").notNull(),
    /** Chemin dans l'espace Blob, unique : documents/<id du projet>/<nom>-<suffixe>.<ext>. */
    pathname: text("pathname").notNull().unique(),
    /** Nom d'origine du fichier. */
    fileName: text("file_name").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("document_size_positive", sql`${t.sizeBytes} > 0`),
    index("document_project_created_idx").on(t.projectId, t.createdAt),
  ],
);

export const documentRequirement = pgTable(
  "document_requirement",
  {
    documentId: uuid("document_id")
      .notNull()
      .references(() => projectDocument.id, { onDelete: "cascade" }),
    requirementId: uuid("requirement_id")
      .notNull()
      .references(() => requirement.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.documentId, t.requirementId] }), index("document_requirement_requirement_idx").on(t.requirementId)],
);

/* -------------------------------------------------------------------------- */
/* Commentaires et journal d'activité                                         */
/* -------------------------------------------------------------------------- */

export const comment = pgTable(
  "comment",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => projectMember.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    taskId: uuid("task_id").references(() => task.id, { onDelete: "cascade" }),
    deliverableId: uuid("deliverable_id").references(() => deliverable.id, { onDelete: "cascade" }),
    milestoneId: uuid("milestone_id").references(() => milestone.id, { onDelete: "cascade" }),
    /** Supprimé avec son document (décision de la tranche 2). */
    documentId: uuid("document_id").references(() => projectDocument.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    check("comment_single_target", sql`num_nonnulls(${t.taskId}, ${t.deliverableId}, ${t.milestoneId}, ${t.documentId}) = 1`),
    index("comment_task_idx").on(t.taskId),
    index("comment_deliverable_idx").on(t.deliverableId),
    index("comment_milestone_idx").on(t.milestoneId),
    index("comment_document_idx").on(t.documentId),
  ],
);

export const activityEvent = pgTable(
  "activity_event",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    actorId: uuid("actor_id")
      .notNull()
      .references(() => projectMember.id, { onDelete: "restrict" }),
    /** Par exemple : task.assigned, task.status_changed, task.closure_refused, review.recorded. */
    type: text("type").notNull(),
    subjectType: text("subject_type").notNull(),
    subjectId: uuid("subject_id").notNull(),
    details: jsonb("details").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [
    index("activity_event_subject_idx").on(t.subjectType, t.subjectId),
    index("activity_event_project_created_idx").on(t.projectId, t.createdAt),
  ],
);
