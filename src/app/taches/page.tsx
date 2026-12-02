import { PageFooter, ProjectShell } from "@/components/project-shell";
import { ProjectTaskBrowser } from "@/components/project-task-browser";

export default function TasksPage() {
  return (
    <ProjectShell currentPage="Tâches">
      <section className="tasks-page">
        <div className="tasks-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />RESPONSABILITÉS DU GROUPE</p>
            <h1>Le travail de chacun,<br/><span>au bon moment.</span></h1>
            <p className="welcome-description">Retrouvez les tâches planifiées par membre et par semaine, fidèlement au plan de travail.</p>
          </div>
          <div aria-hidden="true" className="tasks-heading-art"><span className="tasks-art-line line-a"/><span className="tasks-art-line line-b"/><span className="tasks-art-line line-c"/><i/><b/><em/></div>
        </div>

        <div className="tasks-source-note"><span className="tasks-note-mark">i</span><p>Cette vue reprend les responsabilités du plan de travail. Elle n’affiche pas encore de statut d’avancement, car le plan source ne précise pas l’état réel des tâches.</p></div>
        <ProjectTaskBrowser />
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
