import Link from "next/link";
import { notFound } from "next/navigation";
import { updateDocumentAction } from "@/app/documents/actions";
import { DocumentForm } from "@/components/documents/document-form";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { getDocumentDetail } from "@/server/documents/document-store";
import { canManageDocument } from "@/server/domain/document-rules";
import { listRequirements } from "@/server/tasks/task-store";

export default async function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const db = getDb();
  const [detail, requirements] = await Promise.all([getDocumentDetail(db, member.projectId, id), listRequirements(db, member.projectId)]);
  if (!detail) notFound();
  const allowed = canManageDocument({ memberId: member.memberId, role: member.role }, { authorId: detail.author.id });

  return (
    <ProjectShell currentPage="Documents">
      <section className="tasks-page task-detail-page">
        <Link className="task-back-link" href={`/documents/${detail.id}`}>← {detail.title}</Link>
        <article className="task-panel">
          <p className="section-kicker">MODIFIER LE DOCUMENT</p>
          <h1 className="task-detail-title">{detail.title}</h1>
          {allowed ? (
            <>
              <p className="task-muted">Le fichier « {detail.fileName} » ne change pas. Pour une nouvelle version, déposez un nouveau document.</p>
              <DocumentForm
                action={updateDocumentAction.bind(null, detail.id)}
                cancelHref={`/documents/${detail.id}`}
                requirements={requirements}
                submitLabel="Enregistrer"
                values={{ title: detail.title, description: detail.description ?? "", category: detail.category, requirementIds: detail.requirements.map((r) => r.id) }}
                withFile={false}
              />
            </>
          ) : (
            <p className="task-alert">Seuls l’auteur et le responsable du projet modifient ce document.</p>
          )}
        </article>
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
