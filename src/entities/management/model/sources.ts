/**
 * Pages consultées pour les phases 1 et 2 (au 4 décembre 2026), citées par clé, et texte officiel du décret
 * (lien interne vers sa fiche sur la Fiche projet). Source unique : docs/11, docs/12 et docs/16.
 */
export type SourceKey =
  | "decree"
  | "conatelTransition"
  | "conatelStrategy"
  | "nouvellisteDecree"
  | "nouvellisteRoadmap"
  | "rezoSwitchOff"
  | "rezoRights"
  | "rezoGovernance"
  | "emmus"
  | "ift"
  | "diarioLibre"
  | "wikiAtsc"
  | "wikiDividend";

export type Source = { label: string; title: string; url: string; note?: string };

export const sources: Record<SourceKey, Source> = {
  decree: { label: "Décret", title: "Décret du 27 mars 2026 portant migration vers la TNT, Le Moniteur, Spécial n° 17, 31 mars 2026", url: "/projet#decret", note: "texte officiel" },
  conatelTransition: { label: "CONATEL", title: "La transition de la télévision analogique vers la télévision numérique en Haïti", url: "https://conatel.gouv.ht/node/103" },
  conatelStrategy: { label: "CONATEL", title: "Plan stratégique pour la transition (réunion du 10 août 2016)", url: "https://conatel.gouv.ht/node/231" },
  nouvellisteDecree: { label: "Le Nouvelliste", title: "Publication du décret sur la migration vers la TNT", url: "https://lenouvelliste.com/article/266087/le-decret-portant-sur-la-migration-de-la-television-analogique-vers-la-television-numerique-terrestre-en-haiti-enfin-publie", note: "lecture partielle, accès restreint" },
  nouvellisteRoadmap: { label: "Le Nouvelliste", title: "Feuille de route et plan opérationnel pour la migration", url: "https://lenouvelliste.com/article/267612/une-feuille-de-route-et-un-plan-operationnel-pour-la-migration-vers-la-television-numerique-terrestre-en-haiti", note: "lecture partielle, accès restreint" },
  rezoSwitchOff: { label: "Rezo Nòdwès", title: "Le 30 septembre 2027, l’analogique s’éteint", url: "https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/", note: "analyse signée" },
  rezoRights: { label: "Rezo Nòdwès", title: "Droits acquis des concessionnaires historiques", url: "https://rezonodwes.com/2026/04/migration-tv-numerique-pourquoi-haiti-na-pas-choisi-de-preserver-les-droits-acquis-des-concessionnaires-historiques-comme-la-republique-dominicaine/", note: "tribune" },
  rezoGovernance: { label: "Rezo Nòdwès", title: "Gouvernance, PPP et fréquences 700 MHz", url: "https://rezonodwes.com/2026/05/comment-promouvoir-la-bonne-gouvernance-et-le-partenariat-public-prive-a-travers-la-transition-vers-la-tnt-et-lexploitation-des-frequences-700-mhz/", note: "tribune" },
  emmus: { label: "EMMUS-VI", title: "EMMUS-VI Haïti 2016-2017, rapport final", url: "https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf", note: "tableaux 2.4 et 2.5" },
  ift: { label: "IFT", title: "Analyse du processus de transition à la TDT au Mexique", url: "https://www.ift.org.mx/sites/default/files/conocenos/pleno/otrosdocumentos/adolfo-cuevas-teja/analisisdelprocesodetdtmexico0.pdf" },
  diarioLibre: { label: "Diario Libre", title: "Calendrier de l’extinction analogique en République dominicaine", url: "https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201" },
  wikiAtsc: { label: "ATSC standards", title: "Wikipedia — ATSC standards", url: "https://en.wikipedia.org/wiki/ATSC_standards" },
  wikiDividend: { label: "Digital dividend", title: "Wikipedia — Digital dividend after digital television transition", url: "https://en.wikipedia.org/wiki/Digital_dividend_after_digital_television_transition" },
};

/** Date de consultation des pages citées. */
export const sourcesConsultedOn = "4 décembre 2026";
