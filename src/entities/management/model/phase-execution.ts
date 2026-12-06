import type { RequirementRef } from "@/entities/requirements/model/requirements";

/**
 * Phase 4 — Exécution et suivi de l'étude. Copie de docs/13-phase-4-execution-et-suivi.md :
 * toute modification doit être faite aux deux endroits.
 * Les éléments marqués `proposal` sont des propositions à valider en équipe, pas des règles établies.
 */

export type Origin = "plan" | "decisions" | "proposal";

export const originLabels: Record<Origin, string> = {
  plan: "Plan de travail",
  decisions: "Décisions validées",
  proposal: "Proposition",
};

export type RaciCell = "decide" | "execute" | "peut" | "consulte" | "informe" | "";

export const raciLabels: Record<Exclude<RaciCell, "">, string> = {
  decide: "Décide",
  execute: "Exécute",
  peut: "Peut le faire",
  consulte: "Consulté",
  informe: "Informé",
};

export const executionPhase = {
  lead:
    "Comment le groupe conduira et suivra l’étude de S1 à S24 : lancement, rôles, réunions, indicateurs, calendrier, risques, changements, qualité des livrables et communication.",
  scope: {
    text:
      "Le suivi porte sur le lot 1 du WBS, Études et conception, c’est-à-dire le PFE lui-même : neuf exigences, E1 à E9, à livrer dans les six mois fixés par l’énoncé. Les lots 2 à 6 sont exécutés par l’État, le CONATEL, les opérateurs et les chaînes ; le groupe ne les suit pas.",
    note:
      "Ce qui vient du plan de travail ou des décisions validées est repris tel quel ; le reste est une proposition à valider en équipe. La date de S1 n’est pas encore communiquée : toutes les échéances restent en semaines relatives.",
    rows: [
      { item: "Périmètre suivi", fixed: "Exigences E1 à E9 et leurs livrables", source: "Énoncé, plan de travail" },
      { item: "Durée", fixed: "24 semaines : S1–S18 de travail, S19–S24 de marge et finalisation", source: "Plan de travail" },
      { item: "Points de contrôle", fixed: "Quatre rencontres avec l’encadreur en S5, S9, S13 et S18", source: "Plan de travail" },
      { item: "Avancement", fixed: "Exigences satisfaites sur 9 ; une exigence est satisfaite quand tous ses livrables liés sont approuvés par l’encadreur", source: "Décisions validées" },
      { item: "Outil de suivi", fixed: "L’application du groupe, réservée aux membres connectés", source: "Décisions validées" },
    ],
  },
  launch: {
    lead:
      "L’exécution commence en S1, « Lancement et cadrage », dont le livrable est un plan validé et des lettres envoyées. La liste reprend les tâches S1 du plan et ajoute ce qu’il faut pour que le suivi fonctionne dès la première semaine.",
    rows: [
      { action: "Communiquer la date de début de S1, qui date tout le calendrier", who: "Groupe", origin: "plan" },
      { action: "Tenir la réunion de lancement : relire ce document, valider les propositions marquées", who: "Groupe, animée par R1", origin: "proposal" },
      { action: "Choisir les outils QGIS, Radio Mobile et CloudRF", who: "R1", origin: "plan" },
      { action: "Envoyer les lettres d’introduction ; demander les rendez-vous CONATEL et TNH", who: "R2", origin: "plan" },
      { action: "Collecter les normes ATSC et les recommandations UIT", who: "R3", origin: "plan" },
      { action: "Rassembler le décret du Moniteur et les textes réglementaires", who: "R4", origin: "plan" },
      { action: "Créer les comptes des membres et de l’encadreur dans l’application", who: "Responsable du projet", origin: "decisions" },
      { action: "Ouvrir le dossier partagé : sources, hypothèses, comptes rendus", who: "R1", origin: "proposal" },
    ] satisfies { action: string; who: string; origin: Origin }[],
    note: "Le compte responsable est créé ; les autres comptes se créent depuis la page Équipe, avec un mot de passe temporaire remis en main propre.",
  },
  roles: {
    lead:
      "Chaque membre garde le domaine que lui attribue le plan de travail. Le responsable du projet crée les tâches, gère la planification et approuve les tâches terminées ; l’encadreur juge les livrables.",
    columns: ["Responsable du projet", "Membre affecté", "Encadreur", "Groupe"],
    raci: [
      { activity: "Créer, modifier, supprimer une tâche", cells: ["decide", "consulte", "", ""] },
      { activity: "Faire avancer une tâche (À faire → En cours → En révision)", cells: ["", "execute", "", ""] },
      { activity: "Approuver ou refuser la clôture d’une tâche", cells: ["decide", "informe", "", ""] },
      { activity: "Bloquer ou débloquer une tâche, avec motif", cells: ["peut", "peut", "", ""] },
      { activity: "Modifier les semaines et les activités", cells: ["decide", "", "", "informe"] },
      { activity: "Soumettre un livrable", cells: ["", "execute", "", ""] },
      { activity: "Approuver un livrable, demander des corrections, rejeter", cells: ["", "informe", "decide", ""] },
      { activity: "Valider un choix majeur : architecture, simulations, scénario de migration, rapport final", cells: ["", "", "consulte", "decide"] },
    ] satisfies { activity: string; cells: [RaciCell, RaciCell, RaciCell, RaciCell] }[],
    note:
      "Un refus de clôture renvoie la tâche « En cours » avec un commentaire obligatoire ; une demande de correction renvoie le livrable en cours jusqu’à une nouvelle soumission, et l’historique des revues est conservé.",
  },
  rhythm: {
    lead:
      "Le suivi repose sur trois rythmes : la semaine, la rencontre avec l’encadreur et le chapitre. Le plan impose au moins une réunion interne par semaine, la relecture croisée de chaque chapitre et la validation collective des choix majeurs ; le reste est proposé.",
    timeline: [
      { week: "S1", title: "Lancement et cadrage", items: ["Plan validé", "Lettres envoyées"], next: "E1, E2 en cours" },
      { week: "S5 · point n°1", title: "État des lieux", items: ["Base des stations", "Classification"], next: "E1, E2, E3" },
      { week: "S9 · point n°2", title: "Architecture SFN/MFN", items: ["Matrice et choix", "Paramètres de simulation"], next: "E4, E5" },
      { week: "S13 · point n°3", title: "Couverture et multiplex", items: ["Cartes de couverture", "Chaîne de diffusion"], next: "E4, E6, E7, E8, E9" },
      { week: "S18 · point n°4", title: "Rapport complet, version 1", items: ["Toutes les exigences", "Préparation de la soutenance"], next: "marge" },
      { week: "S19–S24", title: "Marge et finalisation", items: ["Corrections", "Version finale", "Soutenance et dépôt"], next: null },
    ],
    weekly: [
      "Tâches de la semaine : chacun met à jour l’état de ses tâches dans l’application avant la réunion.",
      "Livrable principal de la semaine, d’après le plan : prêt, en retard ou bloqué.",
      "Blocages : motif, qui débloque, avant quelle semaine.",
      "Risques : un risque a-t-il changé de niveau ?",
      "Décisions et changements à noter au compte rendu.",
    ],
    weeklyNote: "Ordre du jour proposé, en 45 minutes au plus. Le jour de la réunion et la rédaction du compte rendu restent à fixer en réunion de lancement.",
    meetings: [
      { number: "n°1", week: "S5", object: "État des lieux, données collectées et classification des stations", submit: "Base de données des stations", requirements: ["E1"] },
      { number: "n°2", week: "S9", object: "Architecture réseau, choix SFN/MFN et paramètres de simulation", submit: "Chapitre ATSC ; matrice SFN/MFN et justification", requirements: ["E2", "E3"] },
      { number: "n°3", week: "S13", object: "Couverture radioélectrique, plan de multiplex et chaîne de diffusion", submit: "Cartes de couverture et plan de multiplex ; liste d’équipements", requirements: ["E4", "E5"] },
      { number: "n°4", week: "S18", object: "Rapport complet, version 1, et préparation de la soutenance", submit: "Rapport complet et chapitres corrigés", requirements: ["E4", "E6", "E7", "E8", "E9"] },
    ] satisfies { number: string; week: string; object: string; submit: string; requirements: RequirementRef[] }[],
    meetingsNote:
      "Proposition : soumettre les livrables dans l’application au moins trois jours avant chaque rencontre, pour que l’encadreur les lise avant ; la rencontre sert alors aux décisions, et ses conclusions sont saisies comme revues des livrables.",
    review:
      "Chaque chapitre est relu par au moins un autre membre avant d’être soumis. Binômes proposés, fondés sur les domaines voisins : R1 et R3 se relisent (radio et réseau), R2 et R4 se relisent (terrain et économie).",
  },
  indicators: {
    lead:
      "Un seul indicateur mesure l’avancement : les exigences satisfaites, sur 9. Les autres signalent un problème à traiter ; l’avancement ne doit jamais être déduit des tâches.",
    rows: [
      { name: "Avancement", formula: "Exigences satisfaites / 9, en pourcentage avec le compte (par exemple 3/9)", alert: "Exigence prévue avant une rencontre et non satisfaite après elle", audience: "Tous", main: true },
      { name: "Tâches par état", formula: "Nombre de tâches À faire, En cours, En révision, Terminée, Bloquée", alert: "—", audience: "Responsable", main: false },
      { name: "Tâches en retard", formula: "Tâches non terminées dont la semaine est passée", alert: "Une tâche en retard de plus d’une semaine", audience: "Responsable, membres affectés", main: false },
      { name: "Tâches bloquées", formula: "Nombre et ancienneté du blocage", alert: "Un blocage ouvert depuis plus d’une semaine", audience: "Responsable", main: false },
      { name: "Clôtures à approuver", formula: "Tâches En révision", alert: "Plus de trois jours sans décision", audience: "Responsable", main: false },
      { name: "Livrables à examiner", formula: "Soumissions sans décision de l’encadreur", alert: "Soumission non examinée à la rencontre suivante", audience: "Encadreur, responsable", main: false },
      { name: "Corrections ouvertes", formula: "Livrables revenus en cours après une demande de correction", alert: "Correction non soumise à nouveau dans les deux semaines", audience: "Membres responsables du livrable", main: false },
      { name: "Marge restante", formula: "Semaines S19–S24 encore disponibles après les retards absorbés", alert: "Moins de quatre semaines de marge", audience: "Groupe", main: false },
      { name: "Prochain jalon", formula: "Rencontre suivante et livrables attendus", alert: "Livrable non soumis trois jours avant", audience: "Tous", main: false },
    ],
    note: "Les tâches en retard et la marge restante ne peuvent être calculées qu’une fois S1 datée. Tous les seuils sont des propositions à valider en réunion de lancement.",
  },
  schedule: {
    lead:
      "Le calendrier de référence est le plan de travail : S1 à S18 pour le travail, S19 à S24 pour les corrections, la version finale, la soutenance et le dépôt. Un retard se traite d’abord dans la semaine, puis sur la marge.",
    rows: [
      { situation: "Démarrage retardé", rule: "Seules les semaines de marge S19–S24 se réduisent", origin: "decisions" },
      { situation: "Tâche en retard d’une semaine", rule: "Signalée en réunion ; le membre affecté propose une nouvelle semaine", origin: "proposal" },
      { situation: "Livrable principal en retard de plus d’une semaine", rule: "Le responsable décide d’un report et l’inscrit dans l’application ; la semaine prise sur la marge est notée", origin: "proposal" },
      { situation: "Livrable attendu à une rencontre et non prêt", rule: "Soumettre la version disponible, signaler les manques, fixer une nouvelle date de revue", origin: "proposal" },
      { situation: "Marge inférieure à quatre semaines", rule: "Revoir le périmètre avec l’encadreur : étude d’une station représentative par groupe, comme le prévoit le plan contre un périmètre trop large", origin: "proposal" },
    ] satisfies { situation: string; rule: string; origin: Origin }[],
  },
  risks: {
    lead:
      "Les risques de la phase 2 (RQ1 à RQ10) concernent la migration nationale. Ceux-ci concernent l’exécution de l’étude : RE1 à RE4 viennent du plan de travail, RE5 à RE9 sont proposés. Le registre est revu brièvement chaque semaine et en entier avant chaque rencontre avec l’encadreur.",
    rows: [
      { ref: "RE1", risk: "Données techniques des stations difficiles à obtenir", signal: "Base de données incomplète en S4", response: "Lettres dès S1, relances, sources publiques, hypothèses documentées", owner: "R2", origin: "plan" },
      { ref: "RE2", risk: "Réponses tardives du CONATEL ou de TNH", signal: "Aucun rendez-vous obtenu en S2", response: "Contacts anticipés ; avancer en parallèle sur les parties indépendantes", owner: "R2", origin: "plan" },
      { ref: "RE3", risk: "Périmètre trop large", signal: "Inventaire non terminé en S5", response: "Classer les stations en groupes et étudier une station représentative par groupe", owner: "R1", origin: "plan" },
      { ref: "RE4", risk: "Démarrage retardé", signal: "Date de S1 non communiquée", response: "Démarrer sans attendre ; réduire seulement la marge S19–S24", owner: "Groupe", origin: "plan" },
      { ref: "RE5", risk: "Visites de terrain empêchées par la situation sécuritaire", signal: "Visite reportée deux fois", response: "Entretiens à distance, sources secondaires, hypothèses documentées", owner: "R2", origin: "proposal" },
      { ref: "RE6", risk: "Outils de simulation mal maîtrisés ou indisponibles", signal: "Modèle non configuré en S10", response: "Prise en main dès S1–S2 ; autre outil parmi QGIS, Radio Mobile, CloudRF", owner: "R1", origin: "proposal" },
      { ref: "RE7", risk: "Version ATSC (1.0 ou 3.0) non confirmée", signal: "Aucune source officielle en S6", response: "Étudier les deux variantes, comme le prévoit la phase 2", owner: "R3", origin: "proposal" },
      { ref: "RE8", risk: "Indisponibilité d’un membre (examens, santé)", signal: "Tâches d’un même membre en retard deux semaines de suite", response: "Réaffectation par le responsable, l’application permet plusieurs affectations", owner: "Responsable", origin: "proposal" },
      { ref: "RE9", risk: "Désaccord sur un choix majeur", signal: "Décision reportée à deux réunions", response: "Arbitrage collectif, puis avis de l’encadreur à la rencontre suivante", owner: "Groupe", origin: "proposal" },
    ] satisfies { ref: string; risk: string; signal: string; response: string; owner: string; origin: Origin }[],
  },
  changes: {
    lead:
      "Est un changement tout ce qui modifie un livrable, une exigence, une semaine ou un choix déjà validé. Les petits ajustements de tâches dans une même semaine n’en sont pas.",
    rows: [
      { change: "Déplacer une tâche ou une activité d’une semaine à une autre", who: "Responsable du projet", trace: "Application (historique de la tâche)" },
      { change: "Reporter un livrable principal ou une rencontre", who: "Responsable, après réunion interne", trace: "Compte rendu et application" },
      { change: "Revenir sur un choix majeur validé (architecture, simulations, scénario)", who: "Groupe ensemble, puis encadreur informé", trace: "Compte rendu" },
      { change: "Modifier le contenu attendu d’une exigence E1 à E9", who: "Encadreur, sur demande du groupe", trace: "Revue du livrable concerné" },
    ],
    note: "Chaque demande précise ce qui change, pourquoi, et son effet sur les semaines, les livrables et les exigences. Les exigences de l’énoncé ne changent qu’avec l’accord de l’encadreur.",
  },
  quality: {
    lead: "Un livrable n’est soumis que s’il passe la liste de contrôle suivante, issue des règles du plan de travail.",
    checklist: [
      "Il répond à l’exigence indiquée (E1 à E9) et le dit explicitement.",
      "Chaque source est citée ; chaque hypothèse est documentée et justifiée.",
      "Il a été relu par au moins un autre membre.",
      "Les choix majeurs qu’il contient ont été validés par le groupe.",
      "Il suit le plan du rapport arrêté en S2.",
    ],
    cycle: [
      { step: "Soumission", detail: "Titre, commentaire, lien externe facultatif" },
      { step: "Revue de l’encadreur", detail: "Approuvé, corrections demandées ou rejeté" },
      { step: "Exigence satisfaite", detail: "Quand tous ses livrables liés sont approuvés" },
    ],
    openQuestions:
      "Deux questions restent ouvertes : un livrable rejeté peut-il être soumis à nouveau, et une exigence déjà satisfaite le reste-t-elle pendant une nouvelle soumission ?",
  },
  communication: {
    lead: "Qui informe qui, de quoi et quand ; les semaines viennent du plan de travail.",
    rows: [
      { with: "Groupe", what: "État des tâches, blocages, décisions", how: "Application ; réunion interne ; compte rendu", when: "Chaque semaine", by: "Tous, compte rendu à attribuer" },
      { with: "Encadreur", what: "Livrables et questions", how: "Soumissions dans l’application ; rencontre", when: "S5, S9, S13, S18, et à chaque soumission", by: "Membres responsables des livrables" },
      { with: "CONATEL", what: "Données, plan de fréquences, validation informelle", how: "Lettres, rendez-vous, compte rendu", when: "S1, S3, S16, S17", by: "R2" },
      { with: "TNH", what: "Visite technique, retour d’expérience", how: "Lettres, visite, fiche d’étude", when: "S1, S7, S14, S17", by: "R2, avec R1, R3 et R4 pour la visite" },
      { with: "Stations de télévision", what: "Données techniques de l’inventaire", how: "Fiches d’enquête, visites", when: "S3–S6, S14", by: "R2 et R3" },
      { with: "Fournisseurs", what: "Prix indicatifs d’équipements", how: "Demandes de devis", when: "S13, S15", by: "R2" },
    ],
  },
  tools: {
    lead:
      "L’application affiche déjà le plan, les exigences, les livrables attendus et les rencontres prévues, mais en lecture seule. Trois tranches la transforment en outil de suivi, dans l’ordre du backlog.",
    slices: [
      { name: "Tâches suivies", content: "Tâches persistées, affectations, états, blocage avec motif, approbation et refus de clôture, historique", enables: "Tâches par état, en retard, bloquées, clôtures à approuver" },
      { name: "Livrables et revues", content: "Soumissions, décisions de l’encadreur, historique des revues, satisfaction des exigences", enables: "Avancement sur 9, livrables à examiner, corrections ouvertes" },
      { name: "Tableau de bord", content: "Vues par rôle, commentaires sur tâches, livrables et jalons, prochains jalons", enables: "Prochain jalon, marge restante, synthèse pour la réunion" },
    ],
  },
  exit:
    "La phase d’exécution se termine quand les neuf exigences sont satisfaites et que le rapport complet, version 1, a été examiné à la rencontre n°4 (S18). La suite, corrections, version finale, soutenance et dépôt (S19–S24), relève de la phase 5, recette et mise en exploitation.",
  toDecide: [
    { item: "Date de début de S1", owner: "Groupe" },
    { item: "Jour de la réunion hebdomadaire et rédaction du compte rendu", owner: "Groupe" },
    { item: "Seuils d’alerte du tableau de bord", owner: "Groupe" },
    { item: "Binômes de relecture croisée", owner: "Groupe" },
    { item: "Délai de soumission avant une rencontre (trois jours proposés)", owner: "Groupe, avec l’encadreur" },
    { item: "Sort d’un livrable rejeté et d’une exigence déjà satisfaite pendant une nouvelle soumission", owner: "Encadreur" },
  ],
};
