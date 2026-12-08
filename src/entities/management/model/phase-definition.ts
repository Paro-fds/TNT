import type { RequirementRef } from "@/entities/requirements/model/requirements";

/**
 * Phase 2 — Définition du projet de migration. Document de travail : le WBS, les dépendances,
 * les placements dans les matrices et les évaluations de risques sont des propositions de l’équipe,
 * pas des données officielles. Source unique : docs/12-phase-2-definition.md.
 */

export const definitionPhase = {
  lead: "Ce document définit le projet de migration dont le PFE conçoit le plan : contexte, acteurs, objectifs, standards et découpage du travail (WBS), puis besoins, budget, dépendances, contraintes, critères de succès et risques.",

  context: {
    lead: "Le cadre légal est posé mais peu appliqué : norme ATSC adoptée en 2013, décret publié en 2026, mise en œuvre qui « traîne ». La fin de l’analogique, au plus tard le 30 septembre 2027, pèse sur tout le reste.",
    rows: [
      { dimension: "Institutions", situation: "CIMTN créé par arrêté en juillet 2013 ; norme américaine ATSC adoptée pour la TNT en ondes claires.", source: "Énoncé" },
      { dimension: "Décret", situation: "Décret du 27 mars 2026 portant migration vers la TNT, publié au Moniteur, Spécial n° 17, du 31 mars 2026. Simulcast pendant une période de transition, puis extinction progressive selon un calendrier du MTPTC, sur proposition du CONATEL.", source: "Décret, art. 52 à 54" },
      { dimension: "Échéance", situation: "Fin de la diffusion analogique au plus tard le 30 septembre 2027.", source: "Décret, art. 54" },
      { dimension: "Parc concerné", situation: "Une trentaine de stations dans le département de l’Ouest, pour la plupart analogiques (NTSC), concentrées dans la zone métropolitaine.", source: "Énoncé" },
      { dimension: "Modèle de diffusion", situation: "Licences d’opérateurs de diffusion attribuées par appel d’offres (art. 9 et 24) ; 2 ou 3 plateformes annoncées par la presse ; appels d’offres non publiés.", source: "Décret ; phase 1 (Rezo Nòdwès)" },
      { dimension: "Environnement physique", situation: "Topographie qui oriente le choix SFN ou MFN ; énergie peu fiable : 41 % des ménages avaient l’électricité en 2016-2017.", source: "Énoncé, phase 1 (EMMUS-VI)" },
      { dimension: "Sécurité", situation: "L’accès aux sites d’émission dépend de la situation sécuritaire.", source: "Phase 1" },
    ],
    note: "Le texte du décret a été lu : signé le 27 mars 2026, il est publié au Moniteur le 31 mars 2026. La version ATSC (1.0 ou 3.0) n’y figure pas : elle sera précisée par circulaire du CONATEL (art. 7).",
  },

  stakeholders: {
    lead: "Quatorze acteurs sont concernés. Les acteurs exécutent ou décident ; les parties prenantes subissent ou influencent la migration sans la conduire. CONATEL et chaînes sont à consulter d’abord : ils détiennent les données de l’inventaire (E1).",
    rows: [
      { name: "État haïtien", kind: "acteur", role: "Fixe le cadre par décret, décide du financement public et de l’aide aux ménages.", expectation: "Extinction tenue au 30 septembre 2027, coût public maîtrisé.", quadrant: "gerer" },
      { name: "CIMTN", kind: "acteur", role: "Comité interministériel créé en 2013 pour piloter la migration.", expectation: "Coordination entre ministères.", quadrant: "gerer" },
      { name: "CONATEL", kind: "acteur", role: "Régulateur : plan de fréquences, feuille de route, sélection des multiplex, licences 700 MHz.", expectation: "Calendrier respecté, spectre libéré.", quadrant: "gerer" },
      { name: "CNMP", kind: "acteur", role: "Conduit les appels d’offres publics des plateformes de multiplex.", expectation: "Procédures régulières.", quadrant: "satisfaire" },
      { name: "Opérateurs de multiplex", kind: "acteur", role: "Déploient émetteurs, sites et liaisons ; vendent la capacité aux chaînes.", expectation: "Rentabilité de la concession.", quadrant: "gerer" },
      { name: "Chaînes de télévision", kind: "acteur", role: "Adaptent studios et liaisons STL, louent une capacité de multiplex.", expectation: "Garder leur audience à un coût supportable.", quadrant: "gerer" },
      { name: "Fournisseurs d’équipements", kind: "acteur", role: "Livrent émetteurs, antennes, encodeurs, décodeurs.", expectation: "Commandes et délais clairs.", quadrant: "informer" },
      { name: "Équipe d’étude et encadreur", kind: "acteur", role: "Conçoivent le plan de migration (le PFE).", expectation: "Plan validé dans les six mois.", quadrant: "informer" },
      { name: "Ménages téléspectateurs", kind: "partie-prenante", role: "S’équipent d’un récepteur ATSC ou d’un décodeur.", expectation: "Garder la télévision gratuite sans dépense excessive.", quadrant: "informer" },
      { name: "TNH", kind: "partie-prenante", role: "Diffuseur public, référence technique (visite prévue en S7).", expectation: "À recueillir.", quadrant: "informer" },
      { name: "Opérateurs mobiles", kind: "partie-prenante", role: "Acheteurs potentiels des licences 700 MHz.", expectation: "Accès au spectre libéré.", quadrant: "satisfaire" },
      { name: "Bailleurs de fonds", kind: "partie-prenante", role: "Financement possible de l’aide aux ménages (hypothèse).", expectation: "Aide ciblée et suivie.", quadrant: "satisfaire" },
      { name: "Annonceurs", kind: "partie-prenante", role: "Financent les chaînes par la publicité.", expectation: "Audience maintenue pendant la transition.", quadrant: "surveiller" },
      { name: "Câble, satellite, internet", kind: "partie-prenante", role: "Alternatives à la TNT gratuite.", expectation: "Concurrence équitable.", quadrant: "surveiller" },
    ] satisfies { name: string; kind: "acteur" | "partie-prenante"; role: string; expectation: string; quadrant: StakeholderQuadrant }[],
    note: "Les attentes et les placements sont des hypothèses de travail, à confirmer lors des enquêtes (E1, S3–S6).",
  },

  objectives: {
    lead: "Objectif central : toutes les stations de la zone diffusent en ATSC avant le 30 septembre 2027, sans que les foyers équipés perdent la télévision gratuite. Seules les cibles fixées par une source sont chiffrées.",
    rows: [
      { ref: "ST1", type: "strategique", objective: "Tenir l’échéance légale", indicator: "Part des stations de la zone qui émettent en numérique", target: "100 % au 30 septembre 2027 (décret)", requirements: ["E7", "E9"] },
      { ref: "ST2", type: "strategique", objective: "Libérer le dividende numérique", indicator: "Canaux 52 à 69 libres de toute émission TV", target: "À l’extinction (CONATEL)", requirements: ["E5"] },
      { ref: "ST3", type: "strategique", objective: "Mutualiser la diffusion", indicator: "Nombre de multiplex desservant la zone", target: "2 à 3 plateformes annoncées", requirements: ["E3", "E5"] },
      { ref: "ST4", type: "strategique", objective: "Maintenir la diversité des chaînes", indicator: "Part des chaînes actuelles encore diffusées après l’extinction", target: "À fixer (E8)", requirements: ["E8"] },
      { ref: "OP1", type: "operationnel", objective: "Couvrir la population de la zone", indicator: "Part de la population desservie par le signal numérique", target: "À fixer (E5, simulations S10–S13)", requirements: ["E3", "E5"] },
      { ref: "OP2", type: "operationnel", objective: "Organiser le simulcast", indicator: "Calendrier de bascule par zone publié, durée de simulcast fixée", target: "Avant le début de la diffusion numérique", requirements: ["E9"] },
      { ref: "OP3", type: "operationnel", objective: "Adapter studios et liaisons", indicator: "Chaînes dotées d’une production numérique et d’une liaison STL", target: "Toutes les chaînes inventoriées", requirements: ["E4", "E5"] },
      { ref: "OP4", type: "operationnel", objective: "Former le personnel", indicator: "Techniciens formés par station", target: "À fixer (plan de formation E4)", requirements: ["E4"] },
      { ref: "OP5", type: "operationnel", objective: "Informer le public", indicator: "Campagne lancée avant l’extinction de chaque zone", target: "Délai à fixer (E9)", requirements: ["E9"] },
      { ref: "FI1", type: "financier", objective: "Chiffrer l’investissement et l’exploitation", indicator: "CAPEX et OPEX par diffuseur et pour l’État", target: "Tableau complet en S15", requirements: ["E6"] },
      { ref: "FI2", type: "financier", objective: "Cibler l’aide aux ménages", indicator: "Part des décodeurs remis à des foyers qui en ont besoin", target: "Mieux que le Mexique, où 54,88 % ne l’étaient pas (IFT)", requirements: ["E6", "E8"] },
      { ref: "FI3", type: "financier", objective: "Rendre l’accès au multiplex supportable", indicator: "Tarif d’accès comparé aux revenus d’une petite chaîne", target: "À fixer (E6, E8)", requirements: ["E6", "E8"] },
    ] satisfies { ref: string; type: ObjectiveType; objective: string; indicator: string; target: string; requirements: RequirementRef[] }[],
    academic: "Objectif académique : remettre l’étude complète, exigences E1 à E9, dans les six mois fixés par l’énoncé.",
  },

  standards: {
    lead: "Le plan doit satisfaire les neuf exigences de l’énoncé en respectant trois familles de standards : la norme ATSC, le cadre réglementaire haïtien et des critères de qualité de service à fixer pendant l’étude.",
    rows: [
      { family: "Technique", standard: "Norme ATSC adoptée par Haïti", imposes: "Canal de 6 MHz ; 19,39 Mbit/s en ATSC 1.0, soit un programme HD et plusieurs SD par canal.", state: "Version 1.0 ou 3.0 à préciser par circulaire du CONATEL (décret, art. 7) ; les deux ne sont pas compatibles (E2)." },
      { family: "Technique", standard: "Réception", imposes: "Les téléviseurs NTSC actuels exigent un décodeur ATSC.", state: "Part du parc déjà compatible à mesurer." },
      { family: "Réglementaire", standard: "Décret du 27 mars 2026", imposes: "Simulcast, puis extinction progressive au plus tard le 30 septembre 2027 ; stations existantes converties en éditeurs de service ; licences d’opérateurs par appel d’offres.", state: "Texte lu ; textes d’application attendus." },
      { family: "Réglementaire", standard: "Plan de fréquences (décret, art. 8)", imposes: "Canaux 2 à 19 (VHF 2–13, UHF 14–19) pour la TNT en clair ; canaux 20 à 50 pour la télévision cryptée et le mobile ; bande 700 MHz (698–806 MHz) réservée au mobile.", state: "Assignations du CONATEL à obtenir." },
      { family: "Réglementaire", standard: "Cahier des charges des appels d’offres multiplex", imposes: "Obligations de couverture, tarifs d’accès, durée des concessions.", state: "Non publié." },
      { family: "Qualité de service", standard: "Seuil de réception et taux de couverture", imposes: "Niveau de champ minimal et part de la population desservie.", state: "À fixer en E5 selon la version ATSC retenue." },
      { family: "Qualité de service", standard: "Continuité de service", imposes: "Alimentation de secours des émetteurs.", state: "Durée d’autonomie à fixer (S14)." },
    ],
    note: "Tant que la version ATSC n’est pas connue, l’étude compare les deux : le choix change le débit par canal, les décodeurs à distribuer et le coût des émetteurs.",
  },

  wbs: {
    lead: "Six lots et 31 lots de travail. Le lot 1, Études et conception, est exactement le périmètre du PFE : un lot de travail par exigence E1 à E9. Les lots 2 à 6 sont exécutés par l’État, le CONATEL, les opérateurs et les chaînes ; le PFE les planifie sans les réaliser.",
    rules: "Découpage orienté livrables (chaque lot de travail produit un résultat vérifiable) et règle des 100 % (tout le travail de la migration figure dans un lot, et rien d’autre), selon le PMI.",
    lots: [
      {
        code: "1", title: "Études et conception", scope: "pfe",
        packages: [
          { code: "1.1", title: "Inventaire des stations", requirement: "E1", deliverable: "Base de données des stations et état des lieux", executor: "Équipe PFE (R2, R3)", timing: "S3–S6", equipment: "Questionnaire, tableur, base de données", profiles: "Enquêteur, ingénieur broadcast" },
          { code: "1.2", title: "Analyse de la norme ATSC", requirement: "E2", deliverable: "Analyse ATSC 1.0 / 3.0 et implications", executor: "Équipe PFE (R3)", timing: "S2, S6", equipment: "Normes ATSC", profiles: "Ingénieur télécoms" },
          { code: "1.3", title: "Architecture SFN/MFN", requirement: "E3", deliverable: "Matrice SFN/MFN et architecture retenue", executor: "Équipe PFE (R1, R3)", timing: "S8–S9", equipment: "QGIS, modèle numérique de terrain", profiles: "Ingénieur radio, géomaticien" },
          { code: "1.4", title: "Besoins et formation", requirement: "E4", deliverable: "Besoins en infrastructures et plan de formation", executor: "Équipe PFE (R1, R4)", timing: "S10–S14", equipment: "Fiches techniques d’équipements", profiles: "Ingénieur broadcast, formateur" },
          { code: "1.5", title: "Multiplex et couverture", requirement: "E5", deliverable: "Plan de multiplex, cartes de couverture, chaîne de diffusion", executor: "Équipe PFE (R1, R3)", timing: "S10–S13", equipment: "Radio Mobile, CloudRF, QGIS", profiles: "Ingénieur radio" },
          { code: "1.6", title: "Chiffrage CAPEX/OPEX", requirement: "E6", deliverable: "Tableau CAPEX/OPEX", executor: "Équipe PFE (R4)", timing: "S15", equipment: "Tableur, devis fournisseurs", profiles: "Économiste" },
          { code: "1.7", title: "Feuille de route", requirement: "E7", deliverable: "Feuille de route", executor: "Équipe PFE (R4)", timing: "S17", equipment: "Outil de planification", profiles: "Chef de projet" },
          { code: "1.8", title: "Accompagnement", requirement: "E8", deliverable: "Mécanismes d’accompagnement", executor: "Équipe PFE (R4)", timing: "S13–S16", equipment: "Textes réglementaires", profiles: "Juriste télécoms, économiste" },
          { code: "1.9", title: "Simulcast et bascule", requirement: "E9", deliverable: "Stratégie de simulcast et calendrier de bascule", executor: "Équipe PFE (R4)", timing: "S17", equipment: "Résultats de 1.5 et 1.6", profiles: "Chef de projet, ingénieur radio" },
        ],
      },
      {
        code: "2", title: "Cadre et pilotage", scope: "etat",
        packages: [
          { code: "2.1", title: "Textes d’application", deliverable: "Arrêtés et règlements d’application du décret", executor: "État, CONATEL", timing: "Avant 2.2", equipment: "—", profiles: "Juriste télécoms" },
          { code: "2.2", title: "Appels d’offres multiplex", deliverable: "Opérateurs de multiplex sélectionnés", executor: "CONATEL, CNMP", timing: "Avant le déploiement (lot 3)", equipment: "Cahier des charges", profiles: "Acheteur public, ingénieur télécoms" },
          { code: "2.3", title: "Licences 700 MHz", deliverable: "Licences 700 MHz attribuées", executor: "CONATEL", timing: "Usage après l’extinction (6.3)", equipment: "—", profiles: "Économiste du spectre, juriste" },
          { code: "2.4", title: "Fonds d’accompagnement", deliverable: "Fonds et règles d’accompagnement", executor: "État, bailleurs", timing: "Avant le lot 5", equipment: "—", profiles: "Économiste, gestionnaire de fonds" },
          { code: "2.5", title: "Pilotage du programme", deliverable: "Tableau de bord du programme", executor: "CIMTN, CONATEL", timing: "Toute la durée", equipment: "Outil de suivi", profiles: "Chef de programme" },
        ],
      },
      {
        code: "3", title: "Réseau de diffusion", scope: "etat",
        packages: [
          { code: "3.1", title: "Sites et pylônes", deliverable: "Sites et pylônes prêts", executor: "Opérateurs de multiplex", timing: "Après 2.2", equipment: "Pylônes, abris, clôtures", profiles: "Génie civil, ingénieur radio" },
          { code: "3.2", title: "Énergie de secours", deliverable: "Alimentation de secours installée", executor: "Opérateurs de multiplex", timing: "Avec 3.1", equipment: "Groupes électrogènes, onduleurs, solaire", profiles: "Électricien, ingénieur énergie" },
          { code: "3.3", title: "Émetteurs et antennes", deliverable: "Émetteurs et antennes installés", executor: "Opérateurs de multiplex", timing: "Après 3.1", equipment: "Émetteurs ATSC, antennes, câbles", profiles: "Technicien d’émission" },
          { code: "3.4", title: "Encodage et multiplexage", deliverable: "Tête de réseau opérationnelle", executor: "Opérateurs de multiplex", timing: "Avec 3.3", equipment: "Encodeurs, multiplexeurs", profiles: "Ingénieur broadcast" },
          { code: "3.5", title: "Mise en service", deliverable: "Réseau mis en service et mesuré", executor: "Opérateurs, CONATEL", timing: "Avant 6.1", equipment: "Mesureur de champ, analyseur", profiles: "Technicien de mesure" },
        ],
      },
      {
        code: "4", title: "Production et liaisons", scope: "etat",
        packages: [
          { code: "4.1", title: "Studios numériques", deliverable: "Studios en production numérique", executor: "Chaînes", timing: "Avant 6.1", equipment: "Caméras, régie, serveurs numériques", profiles: "Technicien vidéo" },
          { code: "4.2", title: "Liaisons STL", deliverable: "Liaisons STL en service", executor: "Chaînes ou opérateurs", timing: "Avant 3.5", equipment: "Faisceaux hertziens ou fibre", profiles: "Ingénieur transmission" },
          { code: "4.3", title: "Formation des techniciens", deliverable: "Techniciens formés", executor: "Chaînes, fournisseurs", timing: "Avant 3.5", equipment: "Supports de formation", profiles: "Formateur" },
        ],
      },
      {
        code: "5", title: "Réception des ménages", scope: "etat",
        packages: [
          { code: "5.1", title: "Ciblage des foyers aidés", deliverable: "Liste des foyers éligibles", executor: "État", timing: "Avant 5.2", equipment: "Données de recensement", profiles: "Statisticien, travailleur social" },
          { code: "5.2", title: "Achat des décodeurs", deliverable: "Décodeurs achetés", executor: "État, bailleurs", timing: "Après 5.1", equipment: "Décodeurs ATSC", profiles: "Acheteur public, logisticien" },
          { code: "5.3", title: "Distribution des décodeurs", deliverable: "Décodeurs remis", executor: "État, partenaires", timing: "Pendant 6.1", equipment: "Points de distribution", profiles: "Logisticien, agents de terrain" },
          { code: "5.4", title: "Information du public", deliverable: "Campagne d’information diffusée", executor: "État, CONATEL, chaînes", timing: "Avant et pendant 6.1", equipment: "Spots, affiches, centre d’appel", profiles: "Communicant" },
        ],
      },
      {
        code: "6", title: "Simulcast et extinction", scope: "etat",
        packages: [
          { code: "6.1", title: "Simulcast", deliverable: "Simulcast en cours", executor: "Chaînes, opérateurs", timing: "Durée à fixer (E9)", equipment: "Émetteurs analogiques et numériques", profiles: "Techniciens d’émission" },
          { code: "6.2", title: "Bascule par zone", deliverable: "Bascules réalisées zone par zone", executor: "CONATEL", timing: "Calendrier E9", equipment: "—", profiles: "Chef de projet" },
          { code: "6.3", title: "Extinction analogique", deliverable: "Analogique éteint", executor: "CONATEL", timing: "Au plus tard le 30 septembre 2027", equipment: "—", profiles: "Contrôleur du spectre" },
          { code: "6.4", title: "Libération 700 MHz", deliverable: "Bande 700 MHz libérée", executor: "CONATEL", timing: "Après 6.3", equipment: "Équipement de contrôle du spectre", profiles: "Contrôleur du spectre" },
          { code: "6.5", title: "Bilan et clôture", deliverable: "Bilan de la migration", executor: "CIMTN", timing: "Après 6.3", equipment: "—", profiles: "Chef de programme" },
        ],
      },
    ] satisfies WbsLot[] as WbsLot[],
    dictionaryNote: "Les délais du lot 1 viennent du plan de travail (S1–S24) ; ceux des lots 2 à 6 sont des fenêtres placées avant l’extinction, aucune durée officielle n’étant publiée. Les quantités viendront de l’inventaire (E1) et du dimensionnement (E4, E5).",
  },

  budget: {
    lead: "Le WBS répartit l’enveloppe par lot et par payeur, pas encore en montants : aucun prix ni quantité n’est connu avant S13–S15. Le chiffrage E6 (S15) remplira la colonne Montant.",
    rows: [
      { lot: "1", payer: "Équipe PFE, université", nature: "Frais d’étude (déplacements, logiciels)", driver: "Nombre de stations visitées", amount: "À établir" },
      { lot: "2", payer: "État, CONATEL", nature: "Fonctionnement", driver: "Durée du programme", amount: "À établir (S15)" },
      { lot: "3", payer: "Opérateurs de multiplex", nature: "Investissement et exploitation", driver: "Nombre de sites, d’émetteurs et de multiplex ; choix SFN ou MFN", amount: "À établir (S13–S15)" },
      { lot: "4", payer: "Chaînes, ou opérateurs pour les STL", nature: "Investissement", driver: "Nombre de chaînes et état de leurs studios (inventaire E1)", amount: "À établir (S13)" },
      { lot: "5", payer: "État, bailleurs éventuels", nature: "Aide sociale", driver: "Nombre de foyers ciblés, prix local d’un décodeur", amount: "Selon la formule" },
      { lot: "6", payer: "Chaînes et opérateurs", nature: "Exploitation en double", driver: "Durée du simulcast (E9)", amount: "À établir (S15, S17)" },
    ],
    levers: [
      "Le choix SFN ou MFN (E3) fixe le nombre de sites et d’émetteurs.",
      "Le ciblage des foyers (lot 5) fixe le poste social, le plus incertain.",
      "Principe retenu en phase 1 : l’infrastructure est payée par les tarifs des multiplex, l’aide aux ménages par les recettes 700 MHz (hypothèse à tester).",
    ],
  },

  dependencies: {
    lead: "Le chemin critique part des textes d’application et de la sélection des multiplex : sans appels d’offres, aucun site ni émetteur ne peut être déployé, et tout retard se reporte sur l’extinction du 30 septembre 2027.",
    criticalPath: ["2.1", "2.2", "3.1–3.4", "3.5", "6.1", "6.2", "6.3", "6.4"],
    criticalLabels: {
      "2.1": "Textes d’application",
      "2.2": "Sélection des multiplex",
      "3.1–3.4": "Réseau de diffusion",
      "3.5": "Mise en service",
      "6.1": "Simulcast",
      "6.2": "Bascule par zone",
      "6.3": "Extinction analogique",
      "6.4": "Libération 700 MHz",
    } as Record<string, string>,
    feeders: [
      { from: "Lot 1 · étude du PFE", into: "2.2", kind: "eclaire", detail: "Architecture, couverture, coûts et calendrier (E1–E9) éclairent la décision, sans la bloquer." },
      { from: "2.4 Fonds d’accompagnement → 5.1 Ciblage → 5.2–5.3 Décodeurs", into: "6.1", kind: "bloque", detail: "L’aide aux ménages court en parallèle ; les décodeurs doivent être remis pendant le simulcast. Le fonds dépend des textes (2.1)." },
      { from: "4.1–4.3 Chaînes prêtes", into: "3.5", kind: "bloque", detail: "Studios, STL et formation doivent être prêts à la mise en service." },
      { from: "5.4 Information du public", into: "6.2", kind: "bloque", detail: "La campagne précède chaque bascule de zone." },
    ] satisfies { from: string; into: string; kind: "bloque" | "eclaire"; detail: string }[],
    external: [
      { dependency: "Circulaire du CONATEL fixant la version ATSC", packages: "1.2, 2.1, 5.2", impact: "Mauvais choix d’émetteurs et de décodeurs", mitigation: "Comparer ATSC 1.0 et 3.0 jusqu’à confirmation" },
      { dependency: "Calendrier des appels d’offres (CONATEL, CNMP)", packages: "2.2, puis tout le chemin critique", impact: "Extinction intenable à la date prévue", mitigation: "Bascule par zone, report négocié de la seule zone en retard" },
      { dependency: "Données des stations", packages: "1.1, puis tout le lot 1", impact: "Dimensionnement et coûts fondés sur des hypothèses", mitigation: "Lettres dès S1, sources publiques, hypothèses documentées" },
      { dependency: "Financement de l’aide aux ménages", packages: "2.4, lot 5", impact: "Foyers privés de signal à l’extinction", mitigation: "Ciblage strict, appel aux bailleurs" },
      { dependency: "Livraison des équipements importés", packages: "3.3, 3.4, 5.2", impact: "Mise en service retardée", mitigation: "Commandes dès la sélection des opérateurs" },
      { dependency: "Énergie et sécurité des sites", packages: "3.1, 3.2, 6.1", impact: "Interruptions de diffusion", mitigation: "Alimentation de secours, sites accessibles" },
    ],
    note: "Le lot 1 n’est sur aucun chemin critique de l’État. Les délais entre lots seront datés dans la feuille de route (E7).",
  },

  constraints: [
    { type: "Délai", constraint: "Extinction au plus tard le 30 septembre 2027 ; étude remise six mois après réception de l’énoncé.", consequence: "Fenêtre fixe ; la marge porte sur le simulcast." },
    { type: "Réglementaire", constraint: "Norme ATSC ; canaux 2 à 19 pour la TNT en clair, 20 à 50 pour la télévision cryptée et le mobile, 700 MHz réservée au mobile (décret, art. 8).", consequence: "Le plan de multiplex se fait dans les canaux 2 à 19." },
    { type: "Technique", constraint: "Versions ATSC 1.0 et 3.0 incompatibles ; topographie de la zone.", consequence: "Dimensionnement en deux variantes tant que la version n’est pas confirmée." },
    { type: "Énergie", constraint: "41 % des ménages avaient l’électricité en 2016-2017 (EMMUS-VI).", consequence: "Chaque site prévoit une alimentation de secours." },
    { type: "Sécurité", constraint: "Accès aux sites et aux stations dépendant de la situation sécuritaire.", consequence: "Sites candidats doublés, visites planifiées avec marge." },
    { type: "Financière", constraint: "Aucune enveloppe publique annoncée par le décret.", consequence: "Le plan propose des sources, sans présumer d’un budget." },
    { type: "Académique", constraint: "Données des stations non publiques ; moyens d’une équipe étudiante.", consequence: "Hypothèses documentées là où les données manquent." },
  ],

  successCriteria: [
    { text: "Toutes les stations de la zone émettent en ATSC et l’analogique est éteint au plus tard le 30 septembre 2027.", objectives: "ST1" },
    { text: "Le taux de couverture fixé en E5 est atteint et mesuré à la mise en service.", objectives: "OP1" },
    { text: "Les foyers ciblés ont reçu leur décodeur avant la bascule de leur zone.", objectives: "FI2, OP5" },
    { text: "Les chaînes inventoriées restent diffusées après l’extinction, sauf choix de leur part.", objectives: "ST4" },
    { text: "La bande 700 MHz est libre de toute émission télévisée.", objectives: "ST2" },
  ],
  studySuccess: "L’étude sera réussie lorsque ses neuf livrables auront été approuvés par l’encadreur, aux rencontres S5, S9, S13 et S18.",

  risks: {
    lead: "La contrainte dominante est le temps : moins de dix mois séparent ce document de l’extinction, et les appels d’offres ne sont pas lancés. Trois risques sont à traiter en priorité.",
    rows: [
      { ref: "RQ1", risk: "Appels d’offres des multiplex lancés trop tard", response: "Bascule par zone, en commençant par la zone la plus prête", zone: "agir" },
      { ref: "RQ2", risk: "Report de l’extinction, comme en République dominicaine", response: "Calendrier par zone qui reste valable si la date bouge", zone: "suivre" },
      { ref: "RQ3", risk: "Foyers privés de signal à l’extinction", response: "Décodeurs ciblés et information avant chaque bascule", zone: "agir" },
      { ref: "RQ4", risk: "Aide aux ménages sans financement", response: "Recettes 700 MHz et bailleurs, à chiffrer en E6", zone: "agir" },
      { ref: "RQ5", risk: "Petites chaînes exclues par le tarif d’accès", response: "Tarif plafonné ou fonds de transition (E8)", zone: "surveiller" },
      { ref: "RQ6", risk: "Version ATSC confirmée tardivement", response: "Étude des deux variantes jusqu’à confirmation", zone: "surveiller" },
      { ref: "RQ7", risk: "Coupures d’énergie et insécurité sur les sites", response: "Alimentation de secours, sites accessibles", zone: "reduire" },
      { ref: "RQ8", risk: "Données des stations inaccessibles pour l’étude", response: "Lettres dès S1, relances, hypothèses documentées", zone: "reduire" },
      { ref: "RQ9", risk: "Contestation juridique du décret", response: "Suivi de la position des diffuseurs et des recours", zone: "surveiller" },
      { ref: "RQ10", risk: "Livraison tardive des équipements importés", response: "Commandes dès la sélection des opérateurs", zone: "suivre" },
    ] satisfies { ref: string; risk: string; response: string; zone: RiskZone }[],
    note: "Placement par probabilité et impact proposé par l’équipe d’étude, à valider ; zones seulement, sans score.",
  },

  dataToCollect: [
    { item: "Assignations de fréquences du CONATEL dans les canaux 2 à 19", owner: "R3" },
    { item: "Cahier des charges des appels d’offres multiplex : couverture exigée, tarifs, durée", owner: "R2" },
    { item: "Portée de la « période de simulcast de trois mois » du décret (art. 11) et calendrier d’arrêt (art. 54)", owner: "R4" },
    { item: "Seuil de réception et taux de couverture visés pour la version ATSC retenue", owner: "R1" },
    { item: "Prix et délais de livraison des émetteurs, encodeurs et liaisons STL", owner: "R3 et R4" },
    { item: "Critères d’éligibilité des foyers à l’aide, s’ils sont définis", owner: "R4" },
  ],
};

export type StakeholderQuadrant = "gerer" | "satisfaire" | "informer" | "surveiller";
export type ObjectiveType = "strategique" | "operationnel" | "financier";
export type RiskZone = "agir" | "surveiller" | "reduire" | "suivre";

export type WorkPackage = {
  code: string;
  title: string;
  requirement?: RequirementRef;
  deliverable: string;
  executor: string;
  timing: string;
  equipment: string;
  profiles: string;
};
export type WbsLot = { code: string; title: string; scope: "pfe" | "etat"; packages: WorkPackage[] };

export const objectiveTypeLabels: Record<ObjectiveType, string> = { strategique: "Stratégique", operationnel: "Opérationnel", financier: "Financier" };

/** Matrice pouvoir × intérêt : position des quadrants. */
export const stakeholderQuadrants: Record<StakeholderQuadrant, { title: string; power: "eleve" | "faible"; interest: "eleve" | "faible" }> = {
  satisfaire: { title: "Satisfaire", power: "eleve", interest: "faible" },
  gerer: { title: "Gérer de près", power: "eleve", interest: "eleve" },
  surveiller: { title: "Surveiller", power: "faible", interest: "faible" },
  informer: { title: "Tenir informés", power: "faible", interest: "eleve" },
};

/** Matrice probabilité × impact : position des zones. */
export const riskZones: Record<RiskZone, { title: string; impact: "eleve" | "modere"; probability: "faible" | "elevee" }> = {
  surveiller: { title: "Surveiller", impact: "eleve", probability: "faible" },
  agir: { title: "Agir en priorité", impact: "eleve", probability: "elevee" },
  suivre: { title: "Suivre", impact: "modere", probability: "faible" },
  reduire: { title: "Réduire", impact: "modere", probability: "elevee" },
};
