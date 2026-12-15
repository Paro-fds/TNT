import Link from "next/link";
import { createDocumentAction } from "@/app/documents/actions";
import { DocumentForm } from "@/components/documents/document-form";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { isStorageConfigured } from "@/server/files/blob-storage";
import { listRequirements } from "@/server/tasks/task-store";

export default async function NewDocumentPage() {
  const member = await requireMember();
  const requirements = await listRequirements(getDb(), member.projectId);

  return (
    <ProjectShell currentPage="Documents">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href="/documents">← Documents</Link>
        <article className="task-panel">
          <p className="section-kicker">NOUVEAU DOCUMENT</p>
          <h1 className="task-detail-title">Déposer un document</h1>
          <p className="task-muted">Le document sera visible par tous les participants. Vous pourrez ensuite en corriger les informations ou le supprimer ; le responsable du projet aussi.</p>
          {isStorageConfigured() ? (
            <DocumentForm action={createDocumentAction} cancelHref="/documents" requirements={requirements} submitLabel="Déposer" values={{ title: "", description: "", category: "", requirementIds: [] }} withFile />
          ) : (
            <p className="task-alert">Le dépôt de fichiers n’est pas configuré sur cet environnement.</p>
          )}
        </article>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
