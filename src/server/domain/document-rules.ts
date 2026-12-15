/**
 * Règles de l'espace Documents (tranche 2 du dépôt de fichiers, docs/02).
 * Pures et indépendantes de Next.js et de la base.
 *
 * - Tout participant (responsable, membres, encadreur) dépose un document et voit tous les documents.
 * - L'auteur ou le responsable corrige les informations (titre, description, catégorie, exigences) ou supprime
 *   le document. Le fichier ne se remplace pas : une nouvelle version se dépose comme un nouveau document.
 * - La suppression efface le fichier du stockage et les commentaires du document ; elle reste inscrite au journal.
 */
import type { MemberRole } from "./permissions";

export const documentCategories = ["sources", "donnees", "comptes_rendus", "travail", "autre"] as const;
export type DocumentCategory = (typeof documentCategories)[number];

export const documentCategoryLabels: Record<DocumentCategory, string> = {
  sources: "Sources et références",
  donnees: "Données d’étude",
  comptes_rendus: "Comptes rendus",
  travail: "Travail en cours",
  autre: "Autre",
};

export const documentCategoryHelp: Record<DocumentCategory, string> = {
  sources: "Textes officiels, normes, articles, documentation technique",
  donnees: "Inventaires, mesures, relevés, tableaux de calcul",
  comptes_rendus: "Rencontres, réunions de groupe, visites",
  travail: "Brouillons et documents de travail partagés",
  autre: "Ce qui n’entre dans aucune autre catégorie",
};

export type DocumentActor = { memberId: string; role: MemberRole };

export function canUploadDocument(role: MemberRole): boolean {
  return role === "responsable" || role === "membre" || role === "encadreur";
}

export function canManageDocument(actor: DocumentActor, document: { authorId: string }): boolean {
  return actor.role === "responsable" || actor.memberId === document.authorId;
}

export class DocumentRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocumentRuleError";
  }
}

export function assertCanManageDocument(actor: DocumentActor, document: { authorId: string }) {
  if (!canManageDocument(actor, document)) throw new DocumentRuleError("Seuls l’auteur du document et le responsable du projet le modifient ou le suppriment.");
}
