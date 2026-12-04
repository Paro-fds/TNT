/**
 * Crée le compte du responsable du projet (une seule fois), puisque personne
 * ne peut encore créer de compte dans l'application.
 *
 * Usage :
 *   npm run auth:bootstrap -- --name "Prénom Nom" --email adresse@exemple.org --initials PN [--plan-ref R1]
 *
 * Le mot de passe temporaire s'affiche une seule fois dans ce terminal ; il devra être
 * changé à la première connexion.
 */
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { eq } from "drizzle-orm";
import { createDb } from "@/server/db/client";
import { project, projectMember } from "@/server/db/schema";
import { AccountInputError, createAccount } from "./account-store";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { values } = parseArgs({
    options: {
      name: { type: "string" },
      email: { type: "string" },
      initials: { type: "string" },
      "plan-ref": { type: "string" },
    },
  });
  if (!values.name || !values.email || !values.initials) {
    throw new AccountInputError('Paramètres requis : --name "Prénom Nom" --email adresse --initials XX [--plan-ref R1]');
  }

  const { db, pool } = createDb();
  try {
    const [current] = await db.select({ id: project.id }).from(project).limit(1);
    if (!current) throw new AccountInputError("Aucun projet en base : lancez d’abord npm run db:seed.");

    const [existing] = await db.select({ id: projectMember.id }).from(projectMember).where(eq(projectMember.role, "responsable")).limit(1);
    if (existing) throw new AccountInputError("Le projet a déjà un responsable ; les autres comptes se créent depuis la page Équipe.");

    const created = await createAccount(db, {
      projectId: current.id,
      name: values.name,
      email: values.email,
      initials: values.initials,
      planRef: values["plan-ref"],
      role: "responsable",
    });

    console.log(`\nCompte responsable créé pour ${created.email}.`);
    console.log(`Mot de passe temporaire : ${created.temporaryPassword}`);
    console.log("Il ne sera plus affiché. Il devra être changé à la première connexion.\n");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof AccountInputError ? `Erreur : ${error.message}` : error);
  process.exit(1);
});
