import type { RequirementRef } from "@/entities/requirements/model/requirements";

/** Énoncé officiel du projet de sortie (lettre d’assignation). Source : docs/10. */
export const projectStatement = {
  issuer: "Université d’État d’Haïti · Faculté des Sciences",
  program: "Filière Génie des Systèmes Électriques et Mécaniques",
  coordinator: "Joses Jean Baptiste, coordonnateur de la filière et encadreur",
  subject: "Assignation de projet de sortie en Génie Électronique",
  deadline: "Six mois à compter de la réception de l’énoncé",
  deadlineNote: "Date de réception non communiquée : le calendrier reste en semaines relatives S1–S24.",
  problem: "Malgré l’adoption d’un cadre normatif et réglementaire, la mise en œuvre effective de la migration traîne.",
  context: [
    "Une trentaine de stations dans le département de l’Ouest, majoritairement analogiques (NTSC), concentrées dans la zone métropolitaine.",
    "CIMTN créé par arrêté en juillet 2013 ; norme américaine ATSC adoptée pour la TNT en ondes claires.",
    "Décret portant migration publié au Moniteur le 31 mars 2026 : coexistence des deux systèmes avant l’extinction. Vérifié sur le texte : signé le 27 mars 2026, Moniteur Spécial n° 17.",
  ],
  specification: [
    { ref: "E1", text: "Inventorier l’état des lieux technique des stations de télévision analogiques concernées." },
    { ref: "E2", text: "Analyser les spécifications techniques de la norme ATSC adoptée par Haïti et ses implications pour les stations existantes." },
    { ref: "E3", text: "Concevoir une architecture de réseau TNT adaptée à la topographie et à la densité de population de Port-au-Prince : SFN ou MFN ?" },
    { ref: "E4", text: "Évaluer les besoins en infrastructure, sites de transmission, équipements de production, de liaison studio/émetteur et de diffusion, et en formation des ressources humaines." },
    { ref: "E5", text: "Configurer les multiplex, proposer une couverture radioélectrique adéquate, un plan d’adaptation des studios et des liaisons STL." },
    { ref: "E6", text: "Estimer les coûts d’investissement et de fonctionnement pour les diffuseurs et pour l’État." },
    { ref: "E7", text: "Proposer une feuille de route et un calendrier de mise en œuvre réaliste." },
    { ref: "E8", text: "Identifier les contraintes réglementaires et proposer des mécanismes d’accompagnement." },
    { ref: "E9", text: "Proposer une stratégie de transition : période de simulcast et calendrier de basculement progressif." },
  ] satisfies { ref: RequirementRef; text: string }[],
};
