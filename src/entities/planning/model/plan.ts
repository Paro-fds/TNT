import { projectMembers } from "@/entities/project/model/team";
import { requirementRefs, type RequirementRef } from "@/entities/requirements/model/requirements";

export type MemberTask = {
  role: string;
  name: string;
  domain: string;
  task: string;
};

export type ProjectWeek = {
  number: number;
  title: string;
  /** Exigences travaillées cette semaine ; vide pour le cadrage initial. */
  requirements: readonly RequirementRef[];
  deliverable: string;
  tasks: MemberTask[];
  milestone?: string;
};

/** Associe, dans l'ordre R1 à R4, une tâche du plan à chaque membre. */
function tasks(items: [string, string, string, string]): MemberTask[] {
  return items.map((task, index) => {
    const member = projectMembers[index];
    return { role: member.role, name: member.name, domain: member.shortDomain, task };
  });
}

export const projectWeeks: ProjectWeek[] = [
  { number: 1, title: "Lancement et cadrage", requirements: [], deliverable: "Plan validé ; lettres envoyées", tasks: tasks(["Coordination ; choix des outils (QGIS, Radio Mobile, CloudRF)", "Lettres d’introduction ; rendez-vous CONATEL et TNH", "Collecte des normes ATSC et recommandations UIT", "Décret du Moniteur et textes réglementaires"]) },
  { number: 2, title: "Bibliographie et méthodologie", requirements: ["E2"], deliverable: "Bibliographie commentée ; plan du rapport", tasks: tasks(["Modèles de propagation (Longley-Rice, UIT-R P.1546)", "Fiches d’enquête et questionnaire CONATEL/TNH", "Synthèse ATSC (8-VSB, canal 6 MHz)", "Synthèse du cadre légal et institutionnel"]) },
  { number: 3, title: "Prise de contact et collecte", requirements: ["E1", "E8"], deliverable: "Premières fiches stations ; notes de rencontre", tasks: tasks(["Données topographiques et de population", "Rencontre CONATEL ; visites des stations", "Paramètres techniques à relever", "Rédaction du contexte institutionnel"]) },
  { number: 4, title: "Inventaire des stations (1)", requirements: ["E1"], deliverable: "Base de données partielle", tasks: tasks(["Cartographie des sites connus (QGIS)", "Visites de terrain", "Saisie et vérification des données techniques", "État des studios et des ressources humaines"]) },
  { number: 5, title: "Inventaire des stations (2)", requirements: ["E1"], deliverable: "Base complète", milestone: "État des lieux, données collectées et classification des stations", tasks: tasks(["Intégration de la base à la carte", "Relances ; préparation du point encadreur", "Consolidation de l’état technique", "Synthèse de l’état des lieux (partie 1)"]) },
  { number: 6, title: "Classement des stations et ATSC", requirements: ["E1", "E2"], deliverable: "Groupes de stations ; chapitre « Normes »", tasks: tasks(["Station représentative par groupe", "Données manquantes ; hypothèses documentées", "Chapitre ATSC et implications pour les stations", "État des lieux (partie 2)"]) },
  { number: 7, title: "Référence TNH", requirements: ["E3", "E4", "E5", "E6", "E7"], deliverable: "Fiche d’étude TNH ; leçons apprises", tasks: tasks(["Visite TNH : émission et RF", "Organisation de la visite ; compte rendu", "Visite TNH : multiplex, encodage, STL", "Visite TNH : coûts et exploitation"]) },
  { number: 8, title: "Critères SFN/MFN", requirements: ["E3"], deliverable: "Grille de critères pondérée", tasks: tasks(["Scénarios et paramètres de simulation", "Cas comparables (Caraïbes, pays voisins)", "Critères et pondération de la matrice", "Critères de coût et de réglementation"]) },
  { number: 9, title: "Matrice SFN vs MFN et choix", requirements: ["E3"], deliverable: "Matrice et justification", milestone: "Architecture réseau, choix SFN/MFN et paramètres de simulation", tasks: tasks(["Critères de couverture et de relief", "Sources ; relecture de la justification", "Remplissage de la matrice ; choix de l’architecture", "Coûts et faisabilité ; préparation du point"]) },
  { number: 10, title: "Modélisation de couverture (1)", requirements: ["E4", "E5"], deliverable: "Modèle configuré ; sites candidats", tasks: tasks(["Configuration des simulations ; ERP et bilan de liaison", "Validation des sites candidats (accès, énergie)", "Niveaux de champ requis et marges ATSC", "Contraintes d’implantation"]) },
  { number: 11, title: "Simulations de couverture (2)", requirements: ["E5"], deliverable: "Cartes de couverture par scénario", tasks: tasks(["Simulations par scénario ; population couverte", "Comparaison avec le terrain", "Interférences ; si SFN : synchronisation et intervalle de garde", "Population couverte (avec R1)"]) },
  { number: 12, title: "Résultats et plan de multiplex", requirements: ["E5"], deliverable: "Plan de multiplex ; couverture retenue", tasks: tasks(["Finalisation des cartes ; analyse de sensibilité", "Méthodologie de simulation", "Multiplex (débit ATSC environ 19,39 Mbit/s), association des programmes", "Impacts pour les diffuseurs"]) },
  { number: 13, title: "Équipements, STL et studios", requirements: ["E4", "E5"], deliverable: "Liste d’équipements", milestone: "Couverture radioélectrique, plan de multiplex et chaîne de diffusion", tasks: tasks(["Spécification émetteurs et antennes", "Prix indicatifs auprès des fournisseurs", "Liaisons STL et chaîne de diffusion", "Adaptation des studios au numérique"]) },
  { number: 14, title: "Infrastructures et ressources humaines", requirements: ["E4"], deliverable: "Besoins en infrastructure ; plan de formation", tasks: tasks(["Énergie et secours (groupes, onduleurs)", "Validation des hypothèses avec TNH et stations", "Pylônes, abris, supervision", "Plan de formation des ressources humaines"]) },
  { number: 15, title: "Évaluation technico-économique", requirements: ["E6"], deliverable: "Tableau CAPEX/OPEX", tasks: tasks(["Quantités d’équipements", "Vérification des prix", "Chiffrage réseau et diffusion", "Modèle de coûts (diffuseurs et État)"]) },
  { number: 16, title: "Réglementation et accompagnement", requirements: ["E8"], deliverable: "Mécanismes d’accompagnement proposés", tasks: tasks(["Relecture de cohérence technique", "Validation informelle avec CONATEL", "Paramètres techniques à réglementer", "Contraintes réglementaires et accompagnement"]) },
  { number: 17, title: "Stratégie de transition", requirements: ["E7", "E9"], deliverable: "Calendrier de basculement ; feuille de route", tasks: tasks(["Phases par zone de couverture", "Consultation CONATEL et TNH", "Simulcast technique (canaux, fréquences temporaires)", "Rédaction de la feuille de route"]) },
  { number: 18, title: "Intégration et relecture", requirements: requirementRefs, deliverable: "Rapport complet, version 1", milestone: "Rapport complet (version 1) et préparation de la soutenance", tasks: tasks(["Intégration des chapitres, cartes et figures", "Relecture de la forme ; bibliographie", "Cohérence technique ; annexes", "Résumé, conclusion, recommandations"]) },
];

export const finalizationWeeks = [
  { weeks: "S19–S20", title: "Corrections", detail: "Corrections demandées par l’encadreur." },
  { weeks: "S21–S22", title: "Version finale", detail: "Version finale, annexes et relecture croisée." },
  { weeks: "S23–S24", title: "Soutenance et dépôt", detail: "Préparation de la soutenance et dépôt avant l’échéance officielle." },
];

/** Semaines portant une rencontre de validation avec l'encadreur. */
export const milestoneWeeks = projectWeeks.flatMap((week) => (week.milestone ? [week.number] : []));
