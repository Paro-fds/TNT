/**
 * Secours en cas d'oubli : réinitialise le mot de passe d'un compte du projet, y compris
 * celui du responsable, qui ne peut pas le faire depuis l'application.
 * À lancer par une personne qui a accès à la base (variables de `.env.local`).
 *
 * Usage :
 *   npm run auth:reset -- --email adresse@exemple.org
 *
 * Le nouveau mot de passe temporaire s'affiche une seule fois dans ce terminal ; toutes les
 * sessions ouvertes du compte sont fermées et le changement sera imposé à la prochaine connexion.
 */
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { eq } from "drizzle-orm";
import { createDb } from "@/server/db/client";
import { projectMember, user } from "@/server/db/schema";
import { AccountInputError, resetPassword } from "./account-store";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { values } = parseArgs({ options: { email: { type: "string" } } });
  const email = values.email?.trim().toLowerCase();
  if (!email) throw new AccountInputError("Paramètre requis : --email adresse");

  const { db, pool } = createDb();
  try {
    const [target] = await db
      .select({ memberId: projectMember.id, projectId: projectMember.projectId })
      .from(projectMember)
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(eq(user.email, email))
      .limit(1);
    if (!target) throw new AccountInputError(`Aucun compte du projet n’utilise l’adresse ${email}.`);

    const reset = await resetPassword(db, { projectId: target.projectId, targetMemberId: target.memberId });
    console.log(`\nMot de passe réinitialisé pour ${reset.name} (${reset.email}).`);
    console.log(`Mot de passe temporaire : ${reset.temporaryPassword}`);
    console.log("Il ne sera plus affiché. Toutes les sessions ont été fermées ; il devra être changé à la prochaine connexion.\n");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof AccountInputError ? `Erreur : ${error.message}` : error);
  process.exit(1);
});
