import type { RequirementRef } from "@/entities/requirements/model/requirements";

/**
 * Phase 5 — Recette et mise en exploitation. Copie de docs/14-phase-5-recette-et-mise-en-exploitation.md :
 * toute modification doit être faite aux deux endroits.
 * Partie A : recette du PFE (lot 1). Partie B : protocole de recette du réseau TNT, simple proposition
 * de l'étude ; aucun seuil chiffré n'y est fixé.
 */

export type AcceptanceOrigin = "plan" | "statement" | "decisions" | "proposal" | "toObtain";

export const acceptanceOriginLabels: Record<AcceptanceOrigin, string> = {
  plan: "Plan de travail",
  statement: "Énoncé",
  decisions: "Décisions validées",
  proposal: "Proposition",
  toObtain: "À obtenir",
};

export const acceptancePhase = {
  lead:
    "Faire accepter l’étude, puis la remettre à ceux qui l’utiliseront ; et proposer comment réceptionner le réseau TNT que d’autres construiront.",
  scope: {
    text:
      "La recette vérifie qu’un résultat est conforme à ce qui était demandé, avant de le déclarer accepté et de le mettre en service. Partie A : la recette du PFE (lot 1 du WBS), en S19–S24. Partie B : un protocole de recette du réseau TNT (lots 3 à 6), que l’étude recommande sans l’exécuter ; il alimente la feuille de route (E7) et la stratégie de transition (E9).",
    note:
      "Les critères d’acceptation, les listes de contrôle et toute la partie B sont des propositions à valider en équipe. Aucun seuil de mesure n’est fixé ici : les valeurs viendront des simulations (E5), du choix de la version ATSC (E2) et des textes du CONATEL.",
    rows: [
      { item: "Fenêtre", fixed: "S19–S20 corrections ; S21–S22 version finale, annexes, relecture croisée ; S23–S24 préparation de la soutenance et dépôt", origin: "plan" },
      { item: "Entrée", fixed: "Rapport complet, version 1, examiné à la rencontre n°4 (S18)", origin: "plan" },
      { item: "Acceptation d’un livrable", fixed: "Approbation de l’encadreur, définitive ; une exigence est satisfaite quand tous ses livrables liés sont approuvés", origin: "decisions" },
      { item: "Délai", fixed: "Six mois à compter de la réception de l’énoncé", origin: "statement" },
      { item: "Démarrage retardé", fixed: "Seules les semaines S19–S24 se réduisent", origin: "decisions" },
      { item: "Soutenance", fixed: "Date, jury, durée et format non communiqués", origin: "toObtain" },
    ] satisfies { item: string; fixed: string; origin: AcceptanceOrigin }[],
  },
  entry: {
    lead:
      "La phase 5 commence quand la phase 4 se termine : le rapport complet, version 1, a été examiné à la rencontre n°4. Avant d’entrer en S19, le groupe fait le point sur trois éléments.",
    rows: [
      { item: "Exigences satisfaites", where: "Page Exigences de l’application", href: "/exigences", need: "Le compte sur 9 et les exigences qui manquent" },
      { item: "Corrections demandées", where: "Fiches des livrables, revues de l’encadreur", href: "/revues", need: "La liste des corrections, par livrable et par membre" },
      { item: "Marge restante", where: "Planification", href: "/planification", need: "Le nombre de semaines encore disponibles sur S19–S24" },
    ],
    note: "Si des exigences ne sont pas satisfaites en S18, leurs livrables passent en tête des corrections de S19–S20.",
  },
  criteria: {
    lead:
      "L’encadreur reste seul juge de l’acceptation. Le tableau propose ce que chaque livrable doit montrer pour être soumis en confiance ; il complète la liste de contrôle qualité de la phase 4.",
    rows: [
      { ref: "E1", deliverable: "Base de données et état des lieux", criterion: "Chaque station de la zone a une fiche ; les données manquantes sont signalées et remplacées par des hypothèses documentées", proof: "Base, fiches, liste des hypothèses" },
      { ref: "E2", deliverable: "Norme numérique ATSC", criterion: "La version adoptée est établie par une source officielle, ou les deux versions 1.0 et 3.0 sont comparées ; les implications pour les stations sont listées", proof: "Chapitre « Normes », sources" },
      { ref: "E3", deliverable: "Matrice SFN/MFN et architecture retenue", criterion: "Les critères sont pondérés, la matrice remplie et le choix justifié, puis validé par le groupe", proof: "Matrice, justification, compte rendu" },
      { ref: "E4", deliverable: "Besoins en infrastructures et équipements ; plan de formation", criterion: "Chaque besoin est relié à un site ou à une station ; la formation est chiffrée en profils et en durées", proof: "Listes de besoins, plan de formation" },
      { ref: "E5", deliverable: "Cartes de couverture, plan de multiplex, chaîne de diffusion", criterion: "Les simulations sont reproductibles (outil, modèle, paramètres) ; le seuil de réception et le taux de couverture visés sont énoncés", proof: "Cartes, paramètres, plan de multiplex" },
      { ref: "E6", deliverable: "Tableau CAPEX/OPEX", criterion: "Coûts séparés pour les diffuseurs et pour l’État ; chaque prix a sa source ou son hypothèse", proof: "Tableau, sources des prix" },
      { ref: "E7", deliverable: "Feuille de route", criterion: "Étapes datées en relatif, responsables institutionnels nommés, étape de recette du réseau incluse (partie B)", proof: "Feuille de route" },
      { ref: "E8", deliverable: "Mécanismes d’accompagnement", criterion: "Chaque contrainte réglementaire identifiée a une réponse proposée ; les textes cités sont référencés", proof: "Chapitre, références" },
      { ref: "E9", deliverable: "Calendrier de basculement", criterion: "Durée du simulcast, ordre des zones et critères de passage d’une zone à l’extinction", proof: "Calendrier, critères de bascule" },
    ] satisfies { ref: RequirementRef; deliverable: string; criterion: string; proof: string }[],
  },
  schedule: {
    lead: "Les trois étapes de la marge et de la finalisation, telles que le plan de travail les prévoit.",
    steps: [
      { weeks: "S19–S20", title: "Corrections", output: "Corrections demandées par l’encadreur, soumises à nouveau dans l’application", who: "Membres responsables des livrables concernés" },
      { weeks: "S21–S22", title: "Version finale", output: "Version finale, annexes, relecture croisée", who: "Groupe, binômes de relecture de la phase 4" },
      { weeks: "S23–S24", title: "Soutenance et dépôt", output: "Présentation répétée ; rapport déposé avant l’échéance officielle", who: "Groupe" },
    ],
    note: "Dans l’application, une demande de correction renvoie le livrable en cours. La version corrigée est une nouvelle soumission, et l’historique des revues est conservé. Une approbation est définitive.",
  },
  finalReport: {
    lead: "Proposition, à compléter par les consignes de la faculté quand elles seront connues.",
    checklist: [
      "Les neuf exigences sont satisfaites dans l’application.",
      "Un tableau relie chaque exigence de l’énoncé au chapitre qui y répond.",
      "Chaque source est citée et chaque hypothèse est réunie dans une liste en annexe.",
      "Les annexes contiennent les fiches des stations, les paramètres de simulation, les cartes et le détail des coûts.",
      "Chaque chapitre a été relu par au moins un autre membre.",
      "Le résumé, la conclusion et les recommandations reprennent les choix validés par le groupe.",
      "La forme suit les consignes de la faculté : page de titre, longueur, nombre d’exemplaires, format de dépôt.",
    ],
  },
  defense: {
    lead: "La préparation de la soutenance est prévue en S23–S24 ; rien d’autre n’est fixé. La structure ci-dessous est une proposition.",
    parts: [
      { part: "Problème et démarche", content: "Contexte, énoncé, méthode, calendrier suivi", by: "R1" },
      { part: "Terrain et état des lieux", content: "Inventaire des stations, classement, leçons de la visite TNH", by: "R2" },
      { part: "Solution technique", content: "Norme ATSC, architecture SFN/MFN, couverture, multiplex, STL", by: "R3, avec R1 pour la couverture" },
      { part: "Économie et transition", content: "CAPEX/OPEX, accompagnement, simulcast, feuille de route", by: "R4" },
      { part: "Conclusion", content: "Recommandations et limites de l’étude", by: "Groupe" },
    ],
    note: "Le groupe prépare aussi la liste des questions probables du jury et fait au moins une répétition complète, chronométrée.",
  },
  handover: {
    lead: "La « mise en exploitation » d’une étude, c’est sa remise à ceux qui l’utiliseront.",
    rows: [
      { to: "Faculté des Sciences, UEH", what: "Rapport final et documents exigés au dépôt", status: "Obligatoire" },
      { to: "Encadreur", what: "Version finale et présentation", status: "Plan de travail" },
      { to: "CONATEL", what: "Synthèse de l’étude et recommandations", status: "Proposition, avec l’accord de l’encadreur" },
      { to: "TNH", what: "Synthèse et fiche d’étude TNH", status: "Proposition, avec l’accord de l’encadreur" },
      { to: "Stations qui ont fourni des données", what: "Remerciements et synthèse non confidentielle", status: "Proposition" },
    ],
    note: "Le groupe archive aussi ses sources, ses données d’inventaire, ses fichiers de simulation et ses comptes rendus dans le dossier partagé, pour qu’un groupe suivant ou une institution puisse reprendre l’étude.",
  },
  network: {
    status:
      "Le réseau sera construit et exploité par d’autres que le groupe. Cette partie propose comment le réceptionner ; elle n’engage ni le CONATEL, ni les opérateurs. Les critères chiffrés sont laissés vides : ils dépendent de la version ATSC retenue (E2), des simulations (E5) et des textes d’application. Le décret du 27 mars 2026 fixe la fin de l’analogique au plus tard au 30 septembre 2027, de façon progressive (art. 54), et confie au CONATEL le contrôle de la conformité des équipements et installations radioélectriques (art. 6).",
    references: [
      { ref: "ATSC A/64B (2008, réaffirmée en 2014)", object: "Pratique recommandée pour mesurer et contrôler la transmission ATSC (8-VSB)", use: "Mise en service des émetteurs", url: "https://www.atsc.org/atsc-documents/a64b-transmission-measurement-and-compliance-for-digital-television" },
      { ref: "IEEE 1631-2008", object: "Mesure de la conformité au masque d’émission 8-VSB", use: "Contrôle du spectre émis", url: "https://tvtechnology.com/news/atsc-compliance" },
      { ref: "ATSC A/74:2010", object: "Performances recommandées des récepteurs", use: "Choix et contrôle des décodeurs distribués", url: "https://www.atsc.org/recommended-practice/a74-receiver-performance-guidelines" },
      { ref: "UIT-R BT.2035-2 (2008)", object: "Méthodes d’évaluation des systèmes de TNT et de leur zone de couverture, dont les mesures sur le terrain", use: "Campagne de mesure de couverture", url: "https://www.itu.int/pub/R-REP-BT.2035" },
    ],
    referencesNote:
      "Ces références valent pour l’ATSC 1.0. Si la version 3.0 est retenue, les documents équivalents sont à identifier en E2. Les limites réglementaires, comme le masque d’émission ou la puissance autorisée, sont celles que fixera le CONATEL.",
    steps: [
      { step: "Réception des équipements", check: "Émetteurs, encodeurs, multiplexeurs et liaisons STL conformes aux commandes", method: "Contrôle à la livraison, essais du fournisseur", criterion: "Cahier des charges d’achat", wbs: "3.3, 3.4, 4.2" },
      { step: "Mise en service des émetteurs", check: "Puissance, spectre, qualité de modulation, fréquence", method: "A/64B, IEEE 1631-2008", criterion: "Limites du CONATEL et du constructeur", wbs: "3.5" },
      { step: "Multiplex et services", check: "Programmes, débits, informations de service et guide affichés correctement", method: "Essais sur des décodeurs du marché", criterion: "Plan de multiplex (E5), dans les canaux 2 à 19 (décret, art. 8)", wbs: "3.4" },
      { step: "Réseau SFN, si retenu", check: "Synchronisation des émetteurs, zones de recouvrement", method: "Mesures sur le terrain aux limites des zones", criterion: "À fixer en E3 et E5", wbs: "3.5" },
      { step: "Couverture", check: "Niveau de champ et qualité de réception, en extérieur et à l’intérieur", method: "Campagne de mesure selon UIT-R BT.2035-2, comparée aux cartes d’E5", criterion: "Seuil de réception et taux de couverture fixés en E5", wbs: "3.5" },
      { step: "Énergie et continuité", check: "Bascule sur l’alimentation de secours, autonomie", method: "Essai de coupure programmé", criterion: "Autonomie fixée en S14 (E4)", wbs: "3.2" },
      { step: "Studios et liaisons", check: "Chaîne complète du studio à l’émetteur, sans interruption", method: "Essai de bout en bout", criterion: "Plan d’adaptation des studios (E5)", wbs: "4.1, 4.2" },
      { step: "Réception chez les ménages", check: "Installation et réception sur un échantillon de foyers équipés", method: "Enquête et visites", criterion: "Taux de réussite à fixer", wbs: "5.2, 5.3" },
      { step: "Passage d’une zone à l’extinction", check: "Couverture mesurée, foyers équipés, public informé", method: "Bilan par zone", criterion: "Critères de bascule fixés en E9", wbs: "6.2, 6.3" },
    ],
    organization: [
      { role: "Prononcer la recette", who: "CONATEL, chargé par le décret de superviser la migration technique et de contrôler la conformité des équipements et installations (art. 6)" },
      { role: "Présenter les ouvrages", who: "Opérateur du multiplex et chaînes concernées" },
      { role: "Mesurer", who: "Équipe technique indépendante de l’opérateur, ou CONATEL" },
    ],
    organizationNote:
      "Chaque recette donne lieu à un procès-verbal, avec ou sans réserves. Une réserve doit être levée avant de passer à l’étape suivante, et en tout cas avant l’extinction d’une zone.",
    inStudy: [
      { ref: "E5", contribution: "Les seuils de réception et de couverture qui serviront de critères de recette", owner: "R1, avec R3" },
      { ref: "E7", contribution: "Une étape de recette par lot dans la feuille de route", owner: "R4" },
      { ref: "E8", contribution: "Le rôle du CONATEL dans la recette, à prévoir dans les mécanismes réglementaires", owner: "R4, avec R2" },
      { ref: "E9", contribution: "Les critères de passage d’une zone à l’extinction", owner: "R4, avec R3" },
    ] satisfies { ref: RequirementRef; contribution: string; owner: string }[],
  },
  exit: "La phase 5 se termine quand le rapport est déposé et que la soutenance a eu lieu. Le bilan qui suit relève de la phase 6, évaluation.",
  toDecide: [
    { item: "Date, jury, durée et format de la soutenance", owner: "Groupe, auprès de la faculté" },
    { item: "Consignes de forme et modalités de dépôt du rapport", owner: "Groupe, auprès de la faculté" },
    { item: "Remise d’une synthèse au CONATEL et à TNH", owner: "Groupe, avec l’encadreur" },
    { item: "Répartition des parties de la soutenance", owner: "Groupe" },
    { item: "Intégration de la partie B dans E5, E7, E8 et E9", owner: "Groupe" },
    { item: "Documents de mesure équivalents si l’ATSC 3.0 est retenu", owner: "R3" },
  ],
};
