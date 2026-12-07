/**
 * Phase 6 — Évaluation. Copie de docs/15-phase-6-evaluation.md : toute modification doit être faite
 * aux deux endroits. C'est un cadre à remplir après la soutenance : aucun résultat n'y est prérempli.
 * Les semaines prévues des exigences viennent de `projectRequirements` ; l'état actuel est lu en base.
 */
export const evaluationPhase = {
  lead:
    "Comparer ce qui a été obtenu à ce qui était prévu, puis en tirer des leçons. Un cadre préparé à l’avance, rempli par le groupe après la soutenance.",
  scope: {
    text:
      "L’évaluation a lieu après la soutenance et le dépôt, à la fin de la phase 5. Ce document fixe la méthode et prépare les grilles ; aucun résultat n’y figure.",
    note: "Les questions, les grilles et le calendrier du bilan sont des propositions à valider en équipe. Les cases marquées « — » seront remplies par le groupe.",
    rows: [
      { item: "Résultats attendus", reference: "Neuf exigences E1 à E9", source: "Énoncé, plan de travail" },
      { item: "Délai attendu", reference: "Six mois ; 24 semaines, dont S19–S24 de marge et de finalisation", source: "Énoncé, plan de travail" },
      { item: "Points de contrôle", reference: "Rencontres S5, S9, S13 et S18", source: "Plan de travail" },
      { item: "Mesure de l’avancement", reference: "Exigences satisfaites sur 9", source: "Décisions validées" },
      { item: "Risques suivis", reference: "RE1 à RE9", source: "Phase 4" },
    ],
  },
  process: [
    { step: "Préparation", content: "Chacun remplit sa part des grilles et note ses trois constats principaux", who: "Chaque membre" },
    { step: "Séance de bilan", content: "Réunion d’environ deux heures, dans les deux semaines qui suivent la soutenance", who: "Groupe, animée par R1" },
    { step: "Avis de l’encadreur", content: "Retour sur le travail, la méthode et la soutenance", who: "Encadreur, s’il l’accepte" },
    { step: "Rédaction", content: "Ce document rempli, puis remis à l’encadreur", who: "R1, relu par le groupe" },
  ],
  axes: [
    { axis: "Résultats", question: "Les neuf exigences sont-elles satisfaites ? Qu’a dit le jury ?", where: "Application, procès-verbal de soutenance" },
    { axis: "Délais", question: "Les livrables sont-ils arrivés aux semaines prévues ? Combien de marge a été consommée ?", where: "Planification, historique des livrables" },
    { axis: "Qualité", question: "Combien de versions et de corrections chaque livrable a-t-il demandé ?", where: "Fiches des livrables, revues" },
    { axis: "Fonctionnement", question: "Les réunions, la relecture croisée et l’outil de suivi ont-ils aidé ?", where: "Comptes rendus, séance de bilan" },
    { axis: "Partenaires", question: "Les données promises par le CONATEL, TNH et les stations sont-elles arrivées ?", where: "Comptes rendus, registre des risques" },
  ],
  requirementsNote:
    "Les semaines prévues viennent du plan de travail ; les autres colonnes se remplissent à partir de l’application. L’état actuel ci-dessous est lu en direct dans l’application.",
  indicators: [
    { name: "Exigences satisfaites", formula: "Satisfaites sur 9, en pourcentage", source: "Application" },
    { name: "Approbation à la première version", formula: "Livrables approuvés sans correction, sur le total des livrables", source: "Application" },
    { name: "Corrections par livrable", formula: "Nombre moyen de demandes de correction", source: "Application" },
    { name: "Marge consommée", formula: "Semaines de S19–S24 utilisées avant la soutenance", source: "Planification" },
    { name: "Respect du délai", formula: "Dépôt avant l’échéance des six mois : oui ou non", source: "Faculté" },
    { name: "Tâches bloquées", formula: "Nombre de blocages et durée moyenne", source: "Application" },
    { name: "Appréciation du jury", formula: "Note ou mention, si elle est communiquée", source: "Procès-verbal" },
  ],
  risks: [
    { ref: "RE1", risk: "Données techniques des stations difficiles à obtenir" },
    { ref: "RE2", risk: "Réponses tardives du CONATEL ou de TNH" },
    { ref: "RE3", risk: "Périmètre trop large" },
    { ref: "RE4", risk: "Démarrage retardé" },
    { ref: "RE5", risk: "Visites de terrain empêchées par la situation sécuritaire" },
    { ref: "RE6", risk: "Outils de simulation mal maîtrisés ou indisponibles" },
    { ref: "RE7", risk: "Version ATSC (1.0 ou 3.0) non confirmée" },
    { ref: "RE8", risk: "Indisponibilité d’un membre" },
    { ref: "RE9", risk: "Désaccord sur un choix majeur" },
  ],
  risksNote: "Un risque survenu sans figurer au registre s’ajoute à la suite du tableau.",
  lessons: {
    lead: "Trois questions guident la séance : qu’est-ce qui a marché, qu’est-ce qui a freiné, et que ferait-on autrement ? Les réponses se notent par thème, avec la cause et une recommandation.",
    themes: [
      "Collecte des données et terrain",
      "Relations avec le CONATEL, TNH et les stations",
      "Simulations et outils techniques",
      "Coordination et réunions internes",
      "Relation avec l’encadreur et revues",
      "Rédaction et relecture croisée",
      "Application de suivi",
    ],
  },
  recommendations: [
    { audience: "Un groupe qui reprendrait le sujet", hint: "" },
    { audience: "La faculté et la filière", hint: "" },
    { audience: "Le CONATEL et les acteurs de la migration", hint: "À relier à la partie B de la phase 5" },
  ],
  closing: [
    { item: "Grilles remplies et document relu par le groupe", owner: "R1" },
    { item: "Document remis à l’encadreur", owner: "R1" },
    { item: "Remerciements au CONATEL, à TNH et aux stations qui ont fourni des données", owner: "R2" },
    { item: "Archives complètes dans le dossier partagé : sources, données, simulations, comptes rendus", owner: "Groupe" },
    { item: "Sort de l’application et des comptes après le projet : conservation, export ou fermeture", owner: "Groupe" },
  ],
};
