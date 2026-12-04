/**
 * Création de comptes : utilisateur Better Auth, identifiant « credential »,
 * participation au projet et événement du journal, dans une seule transaction.
 *
 * Sans dépendance à Next.js : utilisé par l'action du responsable et par le script d'amorçage.
 */
import { randomInt, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { Database } from "@/server/db/client";
import { account, activityEvent, projectMember, user } from "@/server/db/schema";
import type { MemberRole } from "@/server/domain/permissions";

export type NewAccountInput = {
  projectId: string;
  name: string;
  email: string;
  role: MemberRole;
  initials: string;
  planRef?: string | null;
  /** Participation de la personne qui crée le compte ; vide pour l'amorçage du responsable. */
  createdBy?: string | null;
};

export class AccountInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AccountInputError";
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLAN_REF_PATTERN = /^R[1-9]$/;

/** Normalise et valide la saisie ; lève AccountInputError avec un message affichable. */
export function normalizeAccountInput(input: NewAccountInput): NewAccountInput {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = input.email.trim().toLowerCase();
  const initials = input.initials.trim().toUpperCase();
  const planRef = input.planRef?.trim().toUpperCase() || null;

  if (name.length < 2) throw new AccountInputError("Indiquez le nom complet de la personne.");
  if (!EMAIL_PATTERN.test(email)) throw new AccountInputError("Indiquez une adresse électronique valide.");
  if (!/^[A-Z]{1,3}$/.test(initials)) throw new AccountInputError("Les initiales comportent une à trois lettres.");
  if (planRef && !PLAN_REF_PATTERN.test(planRef)) throw new AccountInputError("La référence du plan doit être de la forme R1, R2…");
  if (planRef && input.role === "encadreur") throw new AccountInputError("Seuls les membres du groupe ont une référence R1–R4.");

  return { ...input, name, email, initials, planRef };
}

/** Mot de passe temporaire lisible (sans caractères ambigus), à remettre en main propre. */
export function generateTemporaryPassword(length = 14): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  return Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join("");
}

/** Traduit les violations d'unicité PostgreSQL en messages compréhensibles. */
function describeConflict(error: unknown): string | null {
  const cause = (error as { cause?: { code?: string; constraint?: string } })?.cause ?? (error as { code?: string; constraint?: string });
  if (cause?.code !== "23505") return null;
  if (cause.constraint?.includes("email")) return "Un compte existe déjà avec cette adresse électronique.";
  if (cause.constraint === "project_member_plan_ref_unique") return "Cette référence du plan est déjà attribuée à un autre compte.";
  if (cause.constraint === "project_single_responsable") return "Le projet a déjà un responsable.";
  return "Ce compte entre en conflit avec un compte existant.";
}

/**
 * Crée le compte et renvoie le mot de passe temporaire, qui n'est conservé nulle part en clair.
 * L'utilisateur devra le changer à sa première connexion.
 */
export async function createAccount(db: Database, rawInput: NewAccountInput) {
  const input = normalizeAccountInput(rawInput);
  const temporaryPassword = generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);
  const userId = randomUUID();

  try {
    const member = await db.transaction(async (tx) => {
      await tx.insert(user).values({ id: userId, name: input.name, email: input.email, emailVerified: false, mustChangePassword: true });
      await tx.insert(account).values({ id: randomUUID(), userId, accountId: userId, providerId: "credential", password: passwordHash });
      const [created] = await tx
        .insert(projectMember)
        .values({ projectId: input.projectId, userId, role: input.role, initials: input.initials, planRef: input.planRef ?? null })
        .returning({ id: projectMember.id });
      await tx.insert(activityEvent).values({
        projectId: input.projectId,
        actorId: input.createdBy ?? created.id,
        type: "account.created",
        subjectType: "project_member",
        subjectId: created.id,
        details: { role: input.role, planRef: input.planRef ?? null },
      });
      return created;
    });
    return { memberId: member.id, email: input.email, temporaryPassword };
  } catch (error) {
    const conflict = describeConflict(error);
    if (conflict) throw new AccountInputError(conflict);
    throw error;
  }
}
