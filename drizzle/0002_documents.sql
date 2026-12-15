CREATE TYPE "public"."document_category" AS ENUM('sources', 'donnees', 'comptes_rendus', 'travail', 'autre');--> statement-breakpoint
CREATE TABLE "document_requirement" (
	"document_id" uuid NOT NULL,
	"requirement_id" uuid NOT NULL,
	CONSTRAINT "document_requirement_document_id_requirement_id_pk" PRIMARY KEY("document_id","requirement_id")
);
--> statement-breakpoint
CREATE TABLE "document" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"category" "document_category" NOT NULL,
	"pathname" text NOT NULL,
	"file_name" text NOT NULL,
	"content_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "document_pathname_unique" UNIQUE("pathname"),
	CONSTRAINT "document_size_positive" CHECK ("document"."size_bytes" > 0)
);
--> statement-breakpoint
ALTER TABLE "comment" DROP CONSTRAINT "comment_single_target";--> statement-breakpoint
ALTER TABLE "comment" ADD COLUMN "document_id" uuid;--> statement-breakpoint
ALTER TABLE "document_requirement" ADD CONSTRAINT "document_requirement_document_id_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."document"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_requirement" ADD CONSTRAINT "document_requirement_requirement_id_requirement_id_fk" FOREIGN KEY ("requirement_id") REFERENCES "public"."requirement"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document" ADD CONSTRAINT "document_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document" ADD CONSTRAINT "document_author_id_project_member_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."project_member"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "document_requirement_requirement_idx" ON "document_requirement" USING btree ("requirement_id");--> statement-breakpoint
CREATE INDEX "document_project_created_idx" ON "document" USING btree ("project_id","created_at");--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_document_id_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."document"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "comment_document_idx" ON "comment" USING btree ("document_id");--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_single_target" CHECK (num_nonnulls("comment"."task_id", "comment"."deliverable_id", "comment"."milestone_id", "comment"."document_id") = 1);