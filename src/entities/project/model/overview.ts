export const projectOverview = {
  title: "Étude et conception d’un plan de migration des stations de télévision émettant en ondes claires dans la zone métropolitaine de Port-au-Prince, sur des plateformes numériques",
  summary: "Proposer une solution globale, technique, économique et réglementaire pour migrer progressivement les stations de télévision analogique vers la télévision numérique terrestre.",
  zone: "Zone métropolitaine de Port-au-Prince",
  currentStandard: "NTSC analogique",
  targetStandard: "TNT · ATSC",
  stationEstimate: "Environ 30 stations recensées dans le plan de travail",
  duration: "18 semaines de travail et 6 semaines de marge",
  officialDeadline: "Échéance officielle de six mois",
  method: [
    "Recenser les stations émettant en ondes claires et rassembler leurs données techniques.",
    "Classer les stations par puissance, localisation et équipements, puis étudier une station représentative par groupe.",
    "Comparer les architectures SFN et MFN au moyen d’une matrice d’avantages et d’inconvénients.",
    "Documenter et justifier les hypothèses lorsqu’une donnée technique manque.",
  ],
  partners: [
    { name: "CONATEL", role: "Cadre réglementaire, fréquences et consultation institutionnelle." },
    { name: "TNH", role: "Retour d’expérience sur la diffusion numérique et visites techniques." },
  ],
  risks: [
    { title: "Données techniques difficiles à obtenir", response: "Lettres d’introduction dès le lancement, relances, sources publiques et hypothèses documentées." },
    { title: "Réponses tardives des institutions", response: "Contacts anticipés et avancement parallèle des travaux indépendants." },
    { title: "Périmètre trop large", response: "Classer les stations et analyser en détail une station représentative par groupe." },
    { title: "Démarrage retardé", response: "Démarrer sans attendre ; seules les semaines de marge S19–S24 sont ajustables." },
  ],
};
