/**
 * Règles métier des livrables, soumissions et revues (docs/02).
 * Pures et indépendantes de Next.js et de la base.
 *
 * - En cours → Soumis (soumission par un membre affecté ou le responsable).
 * - Soumis → Approuvé (définitif) | En cours (corrections demandées) | Rejeté — décision de l'encadreur, commentaire obligatoire.
 * - Rejeté → En cours : seul le responsable rouvre, avec un motif.
 * - Une exigence est satisfaite quand elle a au moins un livrable lié et que tous sont approuvés.
 */
import type { MemberRole } from "./permissions";

export const deliverableStatuses = ["en_cours", "soumis", "approuve", "rejete"] as const;
export type DeliverableStatus = (typeof deliverableStatuses)[number];

export const deliverableStatusLabels: Record<DeliverableStatus, string> = {
  en_cours: "En cours",
  soumis: "Soumis",
  approuve: "Approuvé",
  rejete: "Rejeté",
};

export const reviewDecisions = ["approuve", "corrections_demandees", "rejete"] as const;
export type ReviewDecision = (typeof reviewDecisions)[number];

export const reviewDecisionLabels: Record<ReviewDecision, string> = {
  approuve: "Approuver",
  corrections_demandees: "Demander des corrections",
  rejete: "Rejeter",
};

export const reviewOutcomeLabels: Record<ReviewDecision, string> = {
  approuve: "Approuvé",
  corrections_demandees: "Corrections demandées",
  rejete: "Rejeté",
};

/** État du livrable après chaque décision de revue. */
export const statusAfterDecision: Record<ReviewDecision, DeliverableStatus> = {
  approuve: "approuve",
  corrections_demandees: "en_cours",
  rejete: "rejete",
};

export type DeliverableActor = { memberId: string; role: MemberRole };
export type DeliverableState = { status: DeliverableStatus; assigneeIds: readonly string[] };

export class DeliverableRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeliverableRuleError";
  }
}

/** Seul le responsable crée, modifie, affecte, supprime et rouvre les livrables. */
export function canManageDeliverables(role: MemberRole): boolean {
  return role === "responsable";
}

/** L'encadreur supervise : il ne peut pas être responsable d'un livrable. */
export function canOwnDeliverable(role: MemberRole): boolean {
  return role !== "encadreur";
}

export function canSubmit(actor: DeliverableActor, state: DeliverableState): boolean {
  if (state.status !== "en_cours") return false;
  return actor.role === "responsable" || (actor.role === "membre" && state.assigneeIds.includes(actor.memberId));
}

export function canReview(actor: DeliverableActor, state: DeliverableState): boolean {
  return actor.role === "encadreur" && state.status === "soumis";
}

export function canReopen(actor: DeliverableActor, state: DeliverableState): boolean {
  return actor.role === "responsable" && state.status === "rejete";
}

export function assertCanSubmit(actor: DeliverableActor, state: DeliverableState) {
  if (canSubmit(actor, state)) return;
  if (state.status === "soumis") throw new DeliverableRuleError("Une version attend déjà la revue de l’encadreur.");
  if (state.status === "approuve") throw new DeliverableRuleError("Ce livrable est approuvé : l’approbation est définitive.");
  if (state.status === "rejete") throw new DeliverableRuleError("Ce livrable a été rejeté : le responsable doit d’abord le rouvrir.");
  throw new DeliverableRuleError("Seuls les membres responsables du livrable et le responsable du projet le soumettent.");
}

export function assertCanReview(actor: DeliverableActor, state: DeliverableState) {
  if (actor.role !== "encadreur") throw new DeliverableRuleError("Seul l’encadreur rend une décision sur un livrable.");
  if (state.status !== "soumis") throw new DeliverableRuleError("Aucune version de ce livrable n’attend de revue.");
}

export function assertCanReopen(actor: DeliverableActor, state: DeliverableState) {
  if (actor.role !== "responsable") throw new DeliverableRuleError("Seul le responsable du projet rouvre un livrable rejeté.");
  if (state.status !== "rejete") throw new DeliverableRuleError("Seul un livrable rejeté peut être rouvert.");
}

/** Satisfaction calculée, jamais stockée : au moins un livrable lié, tous approuvés. */
export function isRequirementSatisfied(linkedStatuses: readonly DeliverableStatus[]): boolean {
  return linkedStatuses.length > 0 && linkedStatuses.every((status) => status === "approuve");
}

/** Avancement = exigences satisfaites / total, en pourcentage arrondi. */
export function progressPercent(satisfied: number, total: number): number {
  return total ? Math.round((satisfied / total) * 100) : 0;
}

export type RequirementNodeState = "pending" | "active" | "done";

/**
 * État affiché d'une exigence, déduit des seuls livrables liés (jamais des tâches) :
 * satisfaite selon la règle validée ; en cours dès qu'un livrable lié a reçu au moins une version ; sinon à démarrer.
 */
export function requirementNodeState(linked: readonly { status: DeliverableStatus; versionCount: number }[]): RequirementNodeState {
  if (isRequirementSatisfied(linked.map((d) => d.status))) return "done";
  return linked.some((d) => d.versionCount > 0) ? "active" : "pending";
}
