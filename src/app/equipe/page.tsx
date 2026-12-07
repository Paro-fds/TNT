import { eq } from "drizzle-orm";
import { AccountManager, type AccountRow } from "@/components/account-manager";
import { PageFooter, ProjectShell } from "@/components/project-shell";
import { milestoneWeeks } from "@/entities/planning/model/plan";
import { advisor, groupPractices, projectMembers } from "@/entities/project/model/team";
import { requireMember } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { projectMember, user } from "@/server/db/schema";
import { canManageAccounts, canResetPassword, type MemberRole, roleLabels } from "@/server/domain/permissions";

/** Comptes du projet, lus seulement pour le responsable. */
async function loadAccounts(projectId: string, actor: { memberId: string; role: MemberRole }): Promise<AccountRow[]> {
  const rows = await getDb()
    .select({ memberId: projectMember.id, name: user.name, email: user.email, role: projectMember.role, planRef: projectMember.planRef, pending: user.mustChangePassword })
    .from(projectMember)
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(eq(projectMember.projectId, projectId))
    .orderBy(projectMember.role, projectMember.planRef, user.name);
  return rows.map(({ role, ...row }) => ({ ...row, roleLabel: roleLabels[role], resettable: row.memberId !== actor.memberId && canResetPassword(actor.role, role) }));
}

export default async function TeamPage() {
  const member = await requireMember();
  const accounts = canManageAccounts(member.role) ? await loadAccounts(member.projectId, member) : null;
  return (
    <ProjectShell currentPage="Équipe">
      <section className="team-page">
        <div className="team-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" />LES PERSONNES DU PROJET</p>
            <h1>Quatre expertises.<br/><span>Un même objectif.</span></h1>
            <p className="welcome-description">L’équipe réunit coordination, terrain, architecture numérique, économie et réglementation.</p>
          </div>
          <div aria-hidden="true" className="team-heading-art"><span className="team-orbit orbit-a"/><span className="team-orbit orbit-b"/><span className="team-orbit orbit-c"/><i className="team-dot dot-a">R1</i><i className="team-dot dot-b">R2</i><i className="team-dot dot-c">R3</i><i className="team-dot dot-d">R4</i><b className="team-hub"><span/></b></div>
        </div>

        <div className="team-members-grid">
          {projectMembers.map((member) => (
            <article className="team-member-card" key={member.role}>
              <div className="team-member-top"><span className={`team-avatar avatar-${member.color}`}>{member.initials}</span><span className="team-role-label">{member.role} · MEMBRE</span></div>
              <h2>{member.name}</h2>
              <p className="team-domain">{member.domain}</p>
              <p className="team-summary">{member.summary}</p>
              <div className="team-responsibilities"><span>RESPONSABILITÉS</span><ul>{member.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}</ul></div>
            </article>
          ))}
        </div>

        <section className="team-bottom-grid">
          <article className="advisor-card">
            <p className="section-kicker">ENCADREMENT ACADÉMIQUE</p>
            <div className="advisor-main"><span className="advisor-avatar">{advisor.initials}</span><div><h2>{advisor.name}</h2><small>{advisor.title}</small></div></div>
            <p className="advisor-role">{advisor.role}</p>
            <div className="advisor-weeks">{milestoneWeeks.map((week) => <span key={week}>S{week}</span>)}<small>Points de validation prévus</small></div>
          </article>

          <article className="group-practices-card">
            <p className="section-kicker">MODE DE COLLABORATION</p>
            <h2>Des règles pour avancer ensemble.</h2>
            <ul>{groupPractices.map((practice) => <li key={practice}><span>✓</span>{practice}</li>)}</ul>
          </article>
        </section>

        {accounts && <AccountManager accounts={accounts} planMembers={projectMembers.map(({ role, name, initials }) => ({ role, name, initials }))} />}
        {!accounts && <p className="team-note">Les comptes sont créés par le responsable du projet.</p>}
        <PageFooter />
      </section>
    </ProjectShell>
  );
}
