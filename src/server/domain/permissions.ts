/**
 * Règles d'autorisation métier, indépendantes de Next.js, de la base et de l'authentification.
 * Les cas d'usage serveur les appliquent avant toute mutation.
 */
export type MemberRole = "responsable" | "membre" | "encadreur";

export const roleLabels: Record<MemberRole, string> = {
  responsable: "Responsable du projet",
  membre: "Membre",
  encadreur: "Encadreur",
};

/** Seul le responsable du projet crée les comptes. */
export function canManageAccounts(role: MemberRole): boolean {
  return role === "responsable";
}

/**
 * Le responsable réinitialise le mot de passe d'un membre ou de l'encadreur.
 * Le sien ne se réinitialise pas dans l'application : il le change lui-même,
 * ou passe par la commande `npm run auth:reset` en cas d'oubli.
 */
export function canResetPassword(actorRole: MemberRole, targetRole: MemberRole): boolean {
  return actorRole === "responsable" && targetRole !== "responsable";
}

/** Rôles attribuables par le responsable : il n'existe qu'un responsable par projet. */
export const assignableRoles = ["membre", "encadreur"] as const satisfies readonly MemberRole[];
export type AssignableRole = (typeof assignableRoles)[number];

export class AccessDeniedError extends Error {
  constructor(message = "Vous n’avez pas l’autorisation d’effectuer cette action.") {
    super(message);
    this.name = "AccessDeniedError";
  }
}
