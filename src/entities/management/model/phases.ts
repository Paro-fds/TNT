/**
 * Les six phases de gestion de projet suivies par le groupe.
 * Les phases 1, 2, 4 et 5 ont un document rédigé ; la phase 3 correspond au plan S1–S24 déjà établi ;
 * la phase 6 est un cadre préparé, à remplir après la soutenance.
 */
export type PhaseStatus = "redigee" | "etablie" | "cadre" | "a-venir";

export type ManagementPhase = {
  number: number;
  slug: string;
  title: string;
  question: string;
  status: PhaseStatus;
  href?: string;
  contents: string[];
};

export const phaseStatusLabels: Record<PhaseStatus, string> = {
  redigee: "Document rédigé",
  etablie: "Plan établi",
  cadre: "Cadre à remplir",
  "a-venir": "À venir",
};

export const managementPhases: ManagementPhase[] = [
  {
    number: 1,
    slug: "demarrage",
    title: "Préalable et démarrage",
    question: "Pourquoi faire la migration, et est-ce viable ?",
    status: "redigee",
    href: "/gestion-projet/demarrage",
    contents: ["Étude d’opportunité", "Étude de viabilité", "Business plan"],
  },
  {
    number: 2,
    slug: "definition",
    title: "Définition",
    question: "Que faut-il livrer, avec qui, sous quelles contraintes ?",
    status: "redigee",
    href: "/gestion-projet/definition",
    contents: ["Acteurs et objectifs", "Standards et WBS", "Budget, dépendances et risques"],
  },
  {
    number: 3,
    slug: "planification",
    title: "Planification",
    question: "Qui fait quoi, semaine par semaine ?",
    status: "etablie",
    href: "/planification",
    contents: ["Semaines S1–S24", "Responsabilités R1–R4", "Jalons et revues"],
  },
  {
    number: 4,
    slug: "execution",
    title: "Exécution et suivi",
    question: "Le travail avance-t-il comme prévu ?",
    status: "redigee",
    href: "/gestion-projet/execution",
    contents: ["Lancement, rôles et réunions", "Indicateurs et marge", "Risques, changements et qualité"],
  },
  {
    number: 5,
    slug: "recette",
    title: "Recette et mise en exploitation",
    question: "Les livrables sont-ils acceptés ?",
    status: "redigee",
    href: "/gestion-projet/recette",
    contents: ["Critères d’acceptation E1–E9", "Corrections, soutenance et dépôt", "Protocole de recette du réseau"],
  },
  {
    number: 6,
    slug: "evaluation",
    title: "Évaluation",
    question: "Qu’a-t-on appris ?",
    status: "cadre",
    href: "/gestion-projet/evaluation",
    contents: ["Bilan des exigences et indicateurs", "Revue des risques", "Retour d’expérience et clôture"],
  },
];
