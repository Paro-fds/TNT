import type { RequirementRef } from "@/entities/requirements/model/requirements";

/**
 * Décret portant migration vers la TNT, lu dans le texte publié au Moniteur (copie détenue par le groupe).
 * Copie de docs/16-decret-migration-tnt.md : toute modification doit être faite aux deux endroits.
 */
export const migrationDecree = {
  title: "Décret portant migration de la télévision analogique vers la télévision numérique terrestre",
  citation: "Décret du 27 mars 2026 portant migration de la télévision analogique vers la télévision numérique terrestre, Le Moniteur, 181ᵉ année, Spécial n° 17, 31 mars 2026.",
  reference: [
    { label: "Signé", value: "27 mars 2026, en Conseil des ministres" },
    { label: "Publié", value: "Le Moniteur, 181ᵉ année, Spécial n° 17, mardi 31 mars 2026" },
    { label: "Rapport", value: "Ministre des Travaux publics, Transports et Communications" },
    { label: "Structure", value: "8 chapitres, 59 articles" },
  ],
  note: "Le plan de travail datait le décret du 26 mars 2026 ; le texte a été signé le 27 et publié le 31 mars 2026.",
  provisions: [
    { articles: "Art. 7", text: "Norme ATSC adoptée pour la TNT en ondes claires ; la version sera précisée par circulaire du CONATEL.", requirements: ["E2"] },
    { articles: "Art. 8", text: "TNT en clair dans les canaux 2 à 19 (VHF 2–13, UHF 14–19) ; canaux 20 à 50 pour la télévision cryptée et le mobile ; bande 700 MHz (698–806 MHz) pour le mobile 4G/5G.", requirements: ["E3", "E5"] },
    { articles: "Art. 9, 22–25", text: "Licences d’opérateurs de diffusion délivrées par le MTPTC, sur recommandation du CONATEL, après appel d’offres ; réception homogène exigée sur la zone de couverture.", requirements: ["E5", "E8"] },
    { articles: "Art. 15–21, 28", text: "Licences d’éditeurs délivrées par le CONATEL après avis du ministère de la Culture ; convention de diffusion à conclure en 90 jours ; un éditeur ne peut pas exploiter de plateforme.", requirements: ["E8"] },
    { articles: "Art. 10–12", text: "L’État prend les mesures d’accompagnement de la population, sans les détailler ; pour les chaînes, diffusion numérique gratuite pendant trois mois de simulcast, puis 40 % de réduction pendant trois mois.", requirements: ["E6", "E8"] },
    { articles: "Art. 52, 54", text: "Analogique arrêtée au plus tard le 30 septembre 2027, de façon progressive, selon un calendrier du MTPTC sur proposition du CONATEL ; les stations autorisées deviennent des éditeurs de service, avec leurs droits pour la durée restante.", requirements: ["E7", "E9"] },
    { articles: "Art. 47, 56, 57", text: "2 000 000 gourdes d’amende pour une émission analogique après la date d’arrêt ; plus de nouvelle licence analogique ; importation et vente de téléviseurs analogiques interdites.", requirements: ["E8"] },
  ] satisfies { articles: string; text: string; requirements: RequirementRef[] }[],
  awaited: [
    "Circulaire du CONATEL fixant la version ATSC (art. 7)",
    "Calendrier et plan d’arrêt de l’analogique (art. 54)",
    "Cahiers des charges des opérateurs de diffusion et des éditeurs (art. 21, 23)",
    "Modalités de la gratuité et de la réduction de 40 % (art. 13)",
  ],
};
