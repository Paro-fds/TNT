export type ProjectMember = {
  role: string;
  name: string;
  domain: string;
  /** Libellé court utilisé dans le calendrier et les listes de tâches. */
  shortDomain: string;
  summary: string;
  responsibilities: string[];
  initials: string;
  color: string;
};

export const projectMembers: ProjectMember[] = [
  {
    role: "R1",
    name: "Skin-Paolatchi Dorfilus",
    domain: "Coordination et ingénierie radio",
    shortDomain: "Radio",
    summary: "Coordination du groupe, propagation et conception radioélectrique.",
    responsibilities: ["Coordination du projet", "Simulation de couverture (QGIS, Radio Mobile, CloudRF)", "Propagation, sites et énergie"],
    initials: "SD",
    color: "teal",
  },
  {
    role: "R2",
    name: "Joas Guerrier",
    domain: "Terrain, données et institutions",
    shortDomain: "Terrain et données",
    summary: "Collecte et validation des informations auprès des stations et partenaires.",
    responsibilities: ["Enquêtes auprès des stations", "Relations avec CONATEL et TNH", "Collecte et validation des données"],
    initials: "JG",
    color: "blue",
  },
  {
    role: "R3",
    name: "Valcin Vaillant",
    domain: "Architecture réseau et norme ATSC",
    shortDomain: "ATSC et réseau",
    summary: "Architecture de diffusion et paramètres de la chaîne numérique.",
    responsibilities: ["ATSC 1.0/3.0 et multiplex", "Architecture SFN/MFN", "Liaisons STL et chaîne de diffusion"],
    initials: "VV",
    color: "violet",
  },
  {
    role: "R4",
    name: "Widmaken Louis",
    domain: "Économie, réglementation et transition",
    shortDomain: "Économie et réglementation",
    summary: "Évaluation économique et préparation de la transition des diffuseurs.",
    responsibilities: ["CAPEX/OPEX et cadre légal", "Adaptation des studios et ressources humaines", "Simulcast et feuille de route"],
    initials: "WL",
    color: "amber",
  },
];

export const advisor = {
  name: "Joses Jean Baptiste",
  title: "Professeur encadreur",
  role: "Encadrement et validation des étapes clés du projet.",
  initials: "JJ",
};

export const groupPractices = [
  "Tenir au moins une réunion interne par semaine.",
  "Mettre régulièrement à jour les documents partagés.",
  "Tracer les sources et documenter les hypothèses.",
  "Rédiger progressivement et organiser la relecture croisée des chapitres.",
  "Valider collectivement les choix majeurs du projet.",
];
