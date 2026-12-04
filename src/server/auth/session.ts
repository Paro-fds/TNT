import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/server/db";
import { projectMember, user } from "@/server/db/schema";
import type { MemberRole } from "@/server/domain/permissions";
import { auth } from "./auth";

export type CurrentMember = {
  userId: string;
  memberId: string;
  projectId: string;
  name: string;
  email: string;
  role: MemberRole;
  initials: string;
  planRef: string | null;
  mustChangePassword: boolean;
};

/**
 * Personne connectée et sa participation au projet, lues en base à chaque requête
 * (mise en cache pour la durée d'un rendu). `null` sans session ou sans participation.
 */
export const getCurrentMember = cache(async (): Promise<CurrentMember | null> => {
  const current = await auth.api.getSession({ headers: await headers() });
  if (!current) return null;

  const [row] = await getDb()
    .select({
      userId: user.id,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
      memberId: projectMember.id,
      projectId: projectMember.projectId,
      role: projectMember.role,
      initials: projectMember.initials,
      planRef: projectMember.planRef,
    })
    .from(projectMember)
    .innerJoin(user, eq(user.id, projectMember.userId))
    .where(eq(projectMember.userId, current.user.id))
    .limit(1);

  return row ?? null;
});

/**
 * Exige une personne connectée et membre du projet ; redirige sinon.
 * Tant que le mot de passe temporaire n'est pas changé, seule la page de changement est accessible.
 */
export async function requireMember(options: { allowPendingPasswordChange?: boolean } = {}): Promise<CurrentMember> {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");
  if (member.mustChangePassword && !options.allowPendingPasswordChange) redirect("/changer-mot-de-passe");
  return member;
}
