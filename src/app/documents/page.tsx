import Link from "next/link";
import { CommentCount } from "@/components/comments/comment-thread";
import { DocumentCategoryChip, FileTypeBadge } from "@/components/documents/document-ui";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { formatDateTime, TaskAvatars } from "@/components/tasks/task-ui";
import { requireMember } from "@/server/auth/session";
import { countCommentsBy } from "@/server/comments/comment-store";
import { getDb } from "@/server/db";
import { listDeletedDocuments, listDocuments } from "@/server/documents/document-store";
import { type DocumentCategory, documentCategories, documentCategoryLabels } from "@/server/domain/document-rules";
import { formatBytes, STORAGE_QUOTA_BYTES } from "@/server/domain/file-rules";
import { isStorageConfigured } from "@/server/files/blob-storage";
import { storageUsedBytes } from "@/server/files/file-store";
import { listProjectMembers, listRequirements } from "@/server/tasks/task-store";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function DocumentsPage({ searchParams }: { searchParams: SearchParams }) {
  const member = await requireMember();
  const params = await searchParams;
  const db = getDb();
  const [documents, members, requirements, commentCounts, usedBytes, deleted] = await Promise.all([
    listDocuments(db, member.projectId),
    listProjectMembers(db, member.projectId),
    listRequirements(db, member.projectId),
    countCommentsBy(db, member.projectId, "document"),
    storageUsedBytes(db, member.projectId),
    listDeletedDocuments(db, member.projectId, 10),
  ]);
  const storageReady = isStorageConfigured();

  const authorFilter = one(params.auteur);
  const authorId = authorFilter === "moi" ? member.memberId : authorFilter;
  const categoryFilter = (documentCategories as readonly string[]).includes(one(params.categorie)) ? (one(params.categorie) as DocumentCategory) : null;
  const requirementFilter = requirements.some((r) => r.ref === one(params.exigence)) ? one(params.exigence) : "";
  const filtered = documents.filter(
    (d) => (!authorId || d.author.id === authorId) && (!categoryFilter || d.category === categoryFilter) && (!requirementFilter || d.requirementRefs.includes(requirementFilter)),
  );
  const counts = Object.fromEntries(documentCategories.map((c) => [c, documents.filter((d) => d.category === c).length])) as Record<DocumentCategory, number>;
  const filtersActive = Boolean(authorFilter || categoryFilter || requirementFilter);
  const usedPercent = Math.min(100, Math.round((usedBytes / STORAGE_QUOTA_BYTES) * 100));

  return (
    <ProjectShell currentPage="Documents">
      <section className="deliverables-page documents-page">
        <div className="deliverables-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />DOCUMENTS PARTAGÉS</p>
            <h1>Réunir les sources,<br /><span>partager le travail.</span></h1>
            <p className="welcome-description">Textes officiels, données d’étude, comptes rendus et documents de travail du groupe, accessibles à tous les participants.</p>
          </div>
          <div aria-hidden="true" className="deliverables-heading-art"><span className="deliverables-art-page"><i /><i /><i /></span><span className="deliverables-art-wave" /><span className="deliverables-art-check">↑</span></div>
        </div>

        <nav aria-label="Actions des documents" className="task-tabs">
          <Link aria-current="page" href="/documents">Tous les documents</Link>
          {storageReady ? <Link className="task-primary-button task-tabs-action" href="/documents/nouveau">Déposer un document</Link> : null}
        </nav>

        {storageReady ? null : <div className="tasks-source-note"><span className="tasks-note-mark">i</span><p>Le dépôt de fichiers n’est pas configuré sur cet environnement.</p></div>}

        <section aria-label="Documents par catégorie" className="task-counters document-counters">
          {documentCategories.map((c) => (
            <Link aria-current={categoryFilter === c ? "true" : undefined} className="task-counter" href={categoryFilter === c ? "/documents" : `/documents?categorie=${c}`} key={c}>
              <strong>{counts[c]}</strong><span>{documentCategoryLabels[c]}</span>
            </Link>
          ))}
        </section>

        <form action="/documents" className="task-filters deliverable-register-filters">
          <label className="task-filter-field">
            <span>Catégorie</span>
            <select defaultValue={categoryFilter ?? ""} name="categorie">
              <option value="">Toutes</option>
              {documentCategories.map((c) => <option key={c} value={c}>{documentCategoryLabels[c]}</option>)}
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
            <span>Déposé par</span>
            <select defaultValue={authorFilter} name="auteur">
              <option value="">Tout le monde</option>
              <option value="moi">Mes documents</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <div className="task-filter-buttons">
            <button className="task-primary-button" type="submit">Filtrer</button>
            {filtersActive ? <Link className="task-clear-button" href="/documents">Effacer</Link> : null}
          </div>
        </form>

        <div aria-live="polite" className="task-results-heading">
          <strong>{filtered.length} {filtered.length > 1 ? "documents" : "document"}{filtersActive ? ` sur ${documents.length}` : ""}</strong>
          <span className="document-usage">
            Espace utilisé (documents et versions de livrables) : {formatBytes(usedBytes)} sur {formatBytes(STORAGE_QUOTA_BYTES)}
            <meter aria-label="Espace de fichiers utilisé" high={90} max={100} min={0} value={usedPercent} />
          </span>
        </div>

        {filtered.length ? (
          <ul className="deliverable-register document-register">
            {filtered.map((d) => (
              <li key={d.id}>
                <FileTypeBadge contentType={d.contentType} />
                <span>
                  <Link className="task-register-title" href={`/documents/${d.id}`}>{d.title}</Link>
                  <span className="task-register-sub">{d.fileName} · {formatBytes(d.sizeBytes)} · déposé par {d.author.name}, le {formatDateTime(d.createdAt)}</span>
                </span>
                <span className="task-register-meta"><CommentCount count={commentCounts.get(d.id)} />{d.requirementRefs.map((ref) => <span className="task-req-tag" key={ref}>{ref}</span>)}</span>
                <DocumentCategoryChip category={d.category} />
                <TaskAvatars emptyLabel="—" people={[d.author]} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="task-empty-state">
            <span>⌕</span>
            {documents.length ? <strong>Aucun document ne correspond aux filtres</strong> : <strong>Aucun document déposé pour l’instant</strong>}
            <p>{documents.length ? "Modifiez ou effacez les filtres." : "Tout participant peut déposer un document : source, données, compte rendu ou travail en cours."}</p>
            {documents.length ? <Link href="/documents">Effacer les filtres</Link> : storageReady ? <Link href="/documents/nouveau">Déposer un document</Link> : null}
          </div>
        )}

        {deleted.length ? (
          <section aria-labelledby="supprimes" className="task-panel document-deleted">
            <h2 className="task-section-title" id="supprimes">Supprimés récemment</h2>
            <ol className="task-history">
              {deleted.map((event) => (
                <li key={event.id}>
                  <time dateTime={event.createdAt.toISOString()}>{formatDateTime(event.createdAt)}</time>
                  <p><strong>{event.actorName}</strong> a supprimé « {String(event.details?.title ?? "")} » ({String(event.details?.fileName ?? "")})</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <PageFooter />
      </section>
    </ProjectShell>
  );
}
