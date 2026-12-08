import type { SourceKey } from "./sources";

/**
 * Phase 1 — Préalable et démarrage : étude d’opportunité et de viabilité, business plan.
 * Version préliminaire rédigée avant S1. Source unique : docs/11-phase-1-prealable-et-demarrage.md.
 */

export type Sourced = { sources?: SourceKey[] };
export type ViabilityStatus = "favorable" | "a-etablir" | "sous-conditions";

export const viabilityStatusLabels: Record<ViabilityStatus, string> = {
  favorable: "Favorable",
  "a-etablir": "À établir",
  "sous-conditions": "Sous conditions",
};

export const opportunityPhase = {
  owner: "Programme national conduit par l’État, avec le CONATEL comme régulateur",
  status: "Version préliminaire, rédigée avant S1. Les chiffres qui dépendent de l’inventaire (E1, S3–S6) et du chiffrage CAPEX/OPEX (E6, S15) sont marqués « à établir ».",

  context: {
    lead: "La migration n’est plus une option : le décret du 27 mars 2026 impose l’arrêt de la diffusion analogique au plus tard le 30 septembre 2027 (art. 54). La question devient « comment migrer à temps et à quelles conditions ? ».",
    rows: [
      { topic: "Norme", fact: "L’État a adopté la norme américaine ATSC pour la TNT en ondes claires, déjà mentionnée lors d’une réunion CONATEL du 10 août 2016 ; le décret la confirme (art. 7).", check: "Version ATSC 1.0 ou 3.0 : fixée par circulaire du CONATEL (art. 7), à obtenir (E2, S2/S6).", sources: ["conatelStrategy", "conatelTransition", "decree"] },
      { topic: "Décret", fact: "Décret du 27 mars 2026 portant migration de la télévision analogique vers la TNT, signé en Conseil des ministres et publié au Moniteur, 181ᵉ année, Spécial n° 17, du 31 mars 2026 (texte officiel lu). Le Nouvelliste signale aussi une feuille de route et un plan opérationnel du CONATEL.", check: "Feuille de route du CONATEL à obtenir.", sources: ["decree", "nouvellisteRoadmap"] },
      { topic: "Extinction", fact: "Diffusion analogique arrêtée au plus tard le 30 septembre 2027, de façon progressive, selon un calendrier fixé par le MTPTC sur proposition du CONATEL (art. 54). Les stations autorisées gardent leur droit d’exploitation pour la durée restante, converties en éditeurs de service sur une plateforme numérique (art. 52) ; la presse parlait à tort de concessions « caduques ».", check: "Calendrier et plan d’arrêt ; portée de la « période de simulcast de trois mois » (art. 11).", sources: ["decree"] },
      { topic: "Modèle de diffusion", fact: "TNT en clair dans les canaux 2 à 19 (VHF 2–13, UHF 14–19) ; canaux 20 à 50 attribués à la télévision cryptée et au mobile (art. 8). Licences d’opérateurs de diffusion attribuées par appel d’offres (art. 9, 24) ; 2 à 3 plateformes annoncées via CONATEL et la CNMP.", check: "Calendrier des appels d’offres, non publié.", sources: ["decree", "rezoGovernance"] },
      { topic: "Spectre libéré", fact: "Bande 700 MHz (698–806 MHz, canaux 52 à 69) attribuée aux réseaux mobiles 4G/5G (art. 8) : c’est le dividende numérique.", check: "Mode d’attribution des licences 700 MHz.", sources: ["decree", "conatelTransition"] },
      { topic: "Accompagnement", fact: "Pour la population, l’État prend « toutes les mesures d’accompagnement nécessaires », sans les détailler ni dire qui les finance (art. 10). Pour les chaînes : diffusion numérique gratuite pendant trois mois de simulcast, puis frais d’hébergement réduits de 40 % pendant trois mois (art. 11–12).", check: "Contenu et financement des mesures pour les ménages.", sources: ["decree"] },
    ] satisfies ({ topic: string; fact: string; check: string } & Sourced)[],
    note: "Le parc à migrer reste à mesurer : le plan de travail estime une trentaine de stations dans la zone métropolitaine ; une analyse de presse compte environ 134 stations autorisées dans les dix départements. L’inventaire (E1, S3–S6) fixera le chiffre.",
  },

  reasons: {
    lead: "Il faut migrer pour trois raisons principales : la loi l’impose, un canal numérique transporte plusieurs programmes, et le spectre libéré sert au haut débit mobile. Ne rien faire coûterait la perte du signal gratuit pour une part importante des foyers.",
    rows: [
      { reason: "Obligation réglementaire", benefit: "Au plus tard le 30 septembre 2027, l’analogique s’arrête ; une station qui émet encore en analogique encourt 2 000 000 gourdes d’amende, et ses droits ne s’exercent plus que comme éditeur de service sur une plateforme numérique (art. 47, 52, 54).", sources: ["decree"] },
      { reason: "Efficacité du spectre", benefit: "Un canal ATSC de 6 MHz transporte 19,39 Mbit/s : un programme HD avec plusieurs programmes SD, ou jusqu’à six programmes SD, au lieu d’un seul programme analogique.", sources: ["wikiAtsc"] },
      { reason: "Dividende numérique", benefit: "La bande 700 MHz libérée est réservée à la 4G/5G. Ordre de grandeur : 19,12 milliards de dollars aux États-Unis (enchère n° 73), chiffre non transposable à Haïti.", sources: ["conatelTransition", "wikiDividend"] },
      { reason: "Objectifs de politique publique", benefit: "Accès « juste et équitable » à la télévision sur tout le territoire, industrie audiovisuelle et contenus nationaux, réorganisation du paysage audiovisuel.", sources: ["conatelTransition"] },
      { reason: "Alignement régional", benefit: "États-Unis basculés le 12 juin 2009, Mexique le 31 décembre 2015 ; extinctions régionales programmées en République dominicaine entre septembre et décembre 2025.", sources: ["wikiAtsc", "diarioLibre"] },
      { reason: "Coût de l’inaction", benefit: "Au Mexique, sans programme public, 37,45 % des foyers équipés auraient perdu le signal ; avec 10 112 261 téléviseurs distribués, la perte est estimée à 22,28 %.", sources: ["ift"] },
    ] satisfies ({ reason: string; benefit: string } & Sourced)[],
  },

  viability: {
    lead: "La migration est techniquement viable et socialement justifiée à Port-au-Prince ; sa viabilité économique reste à démontrer et dépend de trois conditions : mutualiser la diffusion, cibler l’aide aux ménages et sécuriser l’énergie des sites.",
    rows: [
      { dimension: "Technique", finding: "Norme ATSC éprouvée chez les voisins ; un canal de 6 MHz porte 19,39 Mbit/s.", condition: "Choisir la version (1.0 ou 3.0, non compatibles) et des sites d’émission validés (E2, E3, S10).", status: "favorable", sources: ["wikiAtsc"] },
      { dimension: "Économique", finding: "Coûts des émetteurs, des liaisons STL et de l’adaptation des studios inconnus à ce stade.", condition: "Chiffrage CAPEX/OPEX (E6, S15) ; un multiplex partagé répartit le coût d’un émetteur entre plusieurs chaînes.", status: "a-etablir" },
      { dimension: "Institutionnelle", finding: "Décret publié, feuille de route annoncée ; appels d’offres non publiés ; décret adopté sans Parlement, ce que certains contestent.", condition: "Calendrier officiel des appels d’offres et règles d’accès des chaînes aux multiplex.", status: "sous-conditions", sources: ["rezoSwitchOff"] },
      { dimension: "Sociale", finding: "En 2016-2017, 59,4 % des ménages urbains possédaient un téléviseur, contre 11,5 % en milieu rural (30,7 % au national).", condition: "Récepteurs ou décodeurs accessibles aux foyers modestes ; information du public avant l’extinction.", status: "sous-conditions", sources: ["emmus"] },
      { dimension: "Énergie et sécurité", finding: "41 % des ménages avaient l’électricité (76 % en ville, 17 % en milieu rural) ; l’accès aux sites dépend de la situation sécuritaire.", condition: "Alimentation de secours des émetteurs (S14) et sites accessibles.", status: "sous-conditions", sources: ["emmus"] },
    ] satisfies ({ dimension: string; finding: string; condition: string; status: ViabilityStatus } & Sourced)[],
    note: "Les chiffres EMMUS-VI datent de 2016-2017 et portent sur le milieu urbain. Au Mexique, 54,88 % des téléviseurs distribués sont allés à des foyers qui n’en avaient pas besoin : cibler l’aide est une condition de viabilité.",
  },

  risks: [
    { risk: "Report de l’extinction", signal: "La République dominicaine a repoussé plusieurs fois la sienne : fixée au 31 juillet 2024, puis programmée par région en 2025.", response: "Extinction progressive par zone, avec simulcast, définie en E9 (S17).", sources: ["diarioLibre"] },
    { risk: "Foyers privés de signal", signal: "Sans aide, 37,45 % des foyers mexicains équipés auraient perdu le signal.", response: "Décodeurs ciblés sur les foyers modestes déjà équipés d’un téléviseur.", sources: ["ift"] },
    { risk: "Financement non défini", signal: "Le décret ne dit pas qui finance l’accompagnement des ménages (art. 10).", response: "Plan de financement et chiffrage E6.", sources: ["decree"] },
    { risk: "Exclusion des petites chaînes", signal: "Près d’une centaine de petites et moyennes entreprises sont concessionnaires historiques.", response: "Tarifs d’accès aux multiplex et mécanismes d’accompagnement (E8, S16).", sources: ["rezoRights"] },
    { risk: "Contestation du décret", signal: "Décret adopté par le Conseil des ministres en l’absence de Parlement, comme le reconnaît son préambule.", response: "Suivre la jurisprudence et la position des diffuseurs." },
    { risk: "Données techniques difficiles à obtenir", signal: "Risque déjà identifié dans le plan de travail.", response: "Lettres dès S1, relances, sources publiques, hypothèses documentées." },
  ] satisfies ({ risk: string; signal: string; response: string } & Sourced)[],

  conclusion: {
    verdict: "Opportune et viable sous quatre conditions",
    text: "La migration est obligatoire, multiplie la capacité de chaque canal et libère la bande 700 MHz. L’étude peut se poursuivre ; ces conditions orientent les exigences E3 à E9.",
    conditions: ["Mutualiser la diffusion par multiplex", "Cibler l’aide aux ménages", "Sécuriser l’énergie et l’accès des sites", "Obtenir un calendrier officiel des appels d’offres"],
  },

  market: {
    lead: "Le programme crée un marché de la diffusion par multiplex entre des chaînes qui produisent et des foyers urbains qui reçoivent ; il valorise en plus la bande 700 MHz auprès des opérateurs mobiles.",
    rows: [
      { actor: "Ménages téléspectateurs", role: "Reçoivent gratuitement les programmes ; doivent s’équiper d’un récepteur ATSC ou d’un décodeur.", known: "59,4 % des ménages urbains possédaient un téléviseur en 2016-2017.", toCollect: "Foyers équipés dans la zone, part déjà compatible ATSC, prix local d’un décodeur.", sources: ["emmus"] },
      { actor: "Chaînes de télévision", role: "Deviennent éditeurs de contenus et louent une capacité sur un multiplex.", known: "Une trentaine dans la zone selon le plan ; environ 134 stations autorisées au niveau national.", toCollect: "Inventaire E1 : nombre, puissance, équipements, revenus publicitaires.", sources: ["rezoSwitchOff"] },
      { actor: "Opérateurs de multiplex", role: "Exploitent émetteurs et sites ; vendent de la capacité aux chaînes.", known: "2 à 3 plateformes annoncées, choisies par appel d’offres CONATEL/CNMP.", toCollect: "Cahier des charges, durée des concessions, tarifs d’accès.", sources: ["rezoGovernance"] },
      { actor: "Opérateurs mobiles", role: "Acheteurs potentiels des licences 700 MHz pour la 4G/5G.", known: "Bande 700 MHz réservée au mobile.", toCollect: "Mode et calendrier d’attribution des licences.", sources: ["conatelTransition"] },
      { actor: "Plateformes concurrentes", role: "Câble, satellite, internet et applications : alternatives à la TNT gratuite.", known: "36,8 % des ménages urbains avaient internet et 89,9 % un téléphone portable en 2016-2017.", toCollect: "Abonnés au câble et au satellite dans la zone.", sources: ["emmus"] },
      { actor: "Fournisseurs d’équipements", role: "Émetteurs, antennes, encodeurs, décodeurs.", known: "ATSC déjà en service aux États-Unis, au Mexique et en République dominicaine.", toCollect: "Prix indicatifs (S13), délais de livraison." },
    ] satisfies ({ actor: string; role: string; known: string; toCollect: string } & Sourced)[],
    note: "La demande est concentrée en ville : un foyer rural sur neuf possédait un téléviseur, contre six sur dix en ville. Cela justifie de commencer par la zone métropolitaine.",
  },

  strategy: {
    lead: "Une migration mutualisée et progressive : quelques multiplex partagés, Port-au-Prince en premier, une période de simulcast, puis l’extinction zone par zone avant le 30 septembre 2027.",
    pillars: [
      { title: "Mutualiser", text: "Les chaînes louent une capacité sur 2 à 3 multiplex au lieu d’exploiter chacune son émetteur." },
      { title: "Commencer par la zone métropolitaine", text: "Elle concentre les foyers équipés et les chaînes." },
      { title: "Faire cohabiter analogique et numérique", text: "Le temps que les foyers s’équipent, comme le prévoit le CONATEL.", sources: ["conatelTransition"] },
      { title: "Cibler l’aide", text: "Des décodeurs pour les foyers modestes déjà équipés ; la République dominicaine en a remis plus de 900 000 avec la BID.", sources: ["diarioLibre"] },
      { title: "Informer", text: "Les foyers, bien avant l’extinction de chaque zone." },
    ] satisfies ({ title: string; text: string } & Sourced)[],
    roadmap: [
      { name: "Cadre et sélection", items: ["Décret du 27 mars 2026", "Appels d’offres", "2 à 3 multiplex"], gate: "Opérateurs choisis" },
      { name: "Déploiement", items: ["Sites et émetteurs", "Port-au-Prince d’abord", "Liaisons STL"], gate: "Couverture vérifiée" },
      { name: "Simulcast", items: ["Analogique + ATSC", "Décodeurs ciblés", "Information du public"], gate: "Seuil de foyers équipés" },
      { name: "Extinction", items: ["Par zone de couverture", "Stations en éditeurs de service", "700 MHz libérée"], gate: null },
    ],
    roadmapNote: "Seule l’échéance finale (30 septembre 2027) est fixée ; les autres dates dépendent des appels d’offres. Le découpage par zone sera établi en E9 (S17).",
  },

  governance: [
    { actor: "État haïtien", responsibility: "Fixe le cadre par décret, décide du financement public et de l’aide aux ménages.", status: "Décret publié ; financement non précisé." },
    { actor: "CONATEL", responsibility: "Régulateur : plan de fréquences, feuille de route, sélection des opérateurs de multiplex, licences 700 MHz.", status: "Feuille de route annoncée." },
    { actor: "CNMP", responsibility: "Conduit les appels d’offres publics pour les plateformes de multiplex.", status: "Appels d’offres non publiés.", sources: ["rezoGovernance"] },
    { actor: "Opérateurs de multiplex", responsibility: "Déploient et exploitent émetteurs, sites et liaisons ; vendent la capacité aux chaînes.", status: "À sélectionner." },
    { actor: "Chaînes de télévision", responsibility: "Produisent les programmes et adaptent leurs studios au numérique.", status: "Inventaire E1." },
    { actor: "TNH", responsibility: "Référence technique : retour d’expérience sur la diffusion numérique (visite prévue en S7).", status: "À rencontrer." },
    { actor: "Bailleurs de fonds", responsibility: "Financement possible de l’aide aux ménages, comme la BID en République dominicaine.", status: "Hypothèse." },
  ] satisfies ({ actor: string; responsibility: string; status: string } & Sourced)[],

  financing: {
    lead: "Aucun montant n’est encore chiffré : le plan fixe qui paie quoi et d’où peut venir l’argent. Les montants viendront du chiffrage CAPEX/OPEX (E6, S15) à partir des prix relevés en S13.",
    costs: [
      { item: "Émetteurs ATSC, antennes, encodage et multiplexage", payer: "Opérateurs de multiplex (concession)", amount: "À établir (S13, S15)" },
      { item: "Sites, pylônes, abris et énergie de secours", payer: "Opérateurs de multiplex", amount: "À établir (S14, S15)" },
      { item: "Liaisons studio-émetteur (STL)", payer: "Chaînes ou opérateurs, selon le modèle retenu", amount: "À établir (S13)" },
      { item: "Adaptation des studios au numérique", payer: "Chaînes de télévision", amount: "À établir (S13)" },
      { item: "Décodeurs pour les foyers ciblés", payer: "État, avec bailleurs éventuels", amount: "Formule ci-dessous" },
      { item: "Information du public et suivi de la transition", payer: "État et CONATEL", amount: "À établir (S15)" },
    ],
    funding: [
      { source: "Licences de la bande 700 MHz", finances: "Aide aux ménages et information du public", status: "Hypothèse à tester : le mode d’attribution n’est pas connu." },
      { source: "Capital des opérateurs de multiplex", finances: "Infrastructure de diffusion, remboursée par les tarifs payés par les chaînes", status: "Dépend du cahier des charges des appels d’offres." },
      { source: "Bailleurs multilatéraux", finances: "Décodeurs pour les foyers vulnérables (la BID en République dominicaine)", status: "Hypothèse.", sources: ["diarioLibre"] },
      { source: "Budget de l’État", finances: "Part non couverte par les autres sources", status: "Non précisé par le décret." },
      { source: "Fonds de transition pour les petites chaînes", finances: "Adaptation des studios des petites stations", status: "Proposition d’une tribune, pas une mesure annoncée.", sources: ["rezoGovernance"] },
    ] satisfies ({ source: string; finances: string; status: string } & Sourced)[],
    principle: "Les recettes de la bande 700 MHz couvriraient l’aide aux ménages, l’infrastructure se financerait par les tarifs des multiplex. Principe à vérifier ; le Mexique montre la limite d’une aide mal ciblée.",
  },

  dataToCollect: [
    { item: "Calendrier et plan d’arrêt de l’analogique, fixés par le MTPTC sur proposition du CONATEL (décret, art. 54)", owner: "R4" },
    { item: "Feuille de route et plan opérationnel du CONATEL, calendrier des appels d’offres", owner: "R2" },
    { item: "Version de la norme retenue (ATSC 1.0 ou 3.0), fixée par circulaire du CONATEL (décret, art. 7)", owner: "R3" },
    { item: "Nombre et caractéristiques des stations de la zone (inventaire E1)", owner: "R2 et R3" },
    { item: "Foyers équipés d’un téléviseur dans la zone, chiffre plus récent que l’EMMUS-VI", owner: "R2" },
    { item: "Prix local d’un décodeur ATSC et coût de distribution", owner: "R4" },
    { item: "Sites d’émission candidats et solutions d’énergie de secours", owner: "R1" },
    { item: "Mode d’attribution et valeur attendue des licences 700 MHz", owner: "R4" },
  ],
};
