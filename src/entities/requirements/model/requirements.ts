export const requirementRefs = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9"] as const;

export type RequirementRef = (typeof requirementRefs)[number];

/**
 * Libellé lisible d'une liste d'exigences : « Cadrage initial » si vide,
 * « Toutes les exigences » pour E1–E9, « E3 à E7 » pour une suite d'au moins trois,
 * sinon « E1, E8 ».
 */
export function formatRequirementRefs(refs: readonly RequirementRef[]): string {
  if (refs.length === 0) return "Cadrage initial";
  if (refs.length === requirementRefs.length) return "Toutes les exigences";
  const indexes = refs.map((ref) => requirementRefs.indexOf(ref));
  const contiguous = indexes.every((value, index) => index === 0 || value === indexes[index - 1] + 1);
  if (refs.length >= 3 && contiguous) return `Exigences ${refs[0]} à ${refs[refs.length - 1]}`;
  return `Exigences ${refs.join(", ")}`;
}

export type Requirement = {
  ref: RequirementRef;
  title: string;
  description: string;
  weeks: string[];
  relatedWeeks?: string[];
  deliverable: string;
};

export const projectRequirements: Requirement[] = [
  {
    ref: "E1",
    title: "État des lieux des stations",
    description: "Inventorier l’état des lieux technique des stations analogiques de la zone métropolitaine de Port-au-Prince.",
    weeks: ["S3", "S4", "S5", "S6"],
    deliverable: "Base de données et état des lieux",
  },
  {
    ref: "E2",
    title: "Norme numérique ATSC",
    description: "Analyser la norme ATSC adoptée par Haïti et ses implications pour les stations existantes.",
    weeks: ["S2", "S6"],
    deliverable: "Norme numérique ATSC",
  },
  {
    ref: "E3",
    title: "Architecture TNT",
    description: "Concevoir une architecture TNT adaptée à la topographie et à la densité de population, puis justifier le choix SFN ou MFN.",
    weeks: ["S8", "S9"],
    relatedWeeks: ["S7"],
    deliverable: "Matrice SFN/MFN et architecture retenue",
  },
  {
    ref: "E4",
    title: "Infrastructures et équipements",
    description: "Évaluer les besoins en infrastructures, sites de transmission, équipements de production, de liaison et de diffusion, ainsi que la formation des ressources humaines.",
    weeks: ["S10", "S11", "S12", "S13", "S14"],
    relatedWeeks: ["S7"],
    deliverable: "Besoins en infrastructures et équipements ; plan de formation",
  },
  {
    ref: "E5",
    title: "Couverture et chaîne de diffusion",
    description: "Configurer les multiplex et proposer la couverture radioélectrique, le plan d’adaptation des studios et les liaisons STL.",
    weeks: ["S10", "S11", "S12", "S13"],
    relatedWeeks: ["S7"],
    deliverable: "Cartes de couverture, plan de multiplex et chaîne de diffusion",
  },
  {
    ref: "E6",
    title: "Évaluation des coûts",
    description: "Estimer les coûts d’investissement et de fonctionnement pour les diffuseurs et pour l’État.",
    weeks: ["S15"],
    relatedWeeks: ["S7"],
    deliverable: "Tableau CAPEX/OPEX",
  },
  {
    ref: "E7",
    title: "Feuille de route de mise en œuvre",
    description: "Proposer une feuille de route et un calendrier de mise en œuvre réaliste.",
    weeks: ["S17"],
    relatedWeeks: ["S7"],
    deliverable: "Feuille de route",
  },
  {
    ref: "E8",
    title: "Cadre réglementaire et accompagnement",
    description: "Identifier les contraintes réglementaires et proposer des mécanismes d’accompagnement.",
    weeks: ["S13", "S14", "S15", "S16"],
    relatedWeeks: ["S3"],
    deliverable: "Mécanismes d’accompagnement",
  },
  {
    ref: "E9",
    title: "Stratégie de transition",
    description: "Définir la stratégie de transition, notamment le simulcast et le calendrier de basculement progressif.",
    weeks: ["S17"],
    deliverable: "Calendrier de basculement",
  },
];
