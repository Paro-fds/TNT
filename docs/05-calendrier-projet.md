# Calendrier et responsabilités du projet

Source métier : plan de travail du projet de sortie fourni par le groupe. Les tâches et livrables ci-dessous sont des données à reprendre fidèlement, pas des choix générés par l’application.

## Participants

| Référence | Membre | Domaine |
| --- | --- | --- |
| R1 | Skin-Paolatchi Dorfilus | Coordination et ingénierie radio : propagation, simulations, sites et énergie |
| R2 | Joas Guerrier | Terrain, données et institutions : enquêtes, CONATEL, TNH, collecte et validation |
| R3 | Valcin Vaillant | Architecture réseau et ATSC : multiplex, SFN/MFN, STL, chaîne de diffusion |
| R4 | Widmaken Louis | Économie, réglementation et transition : CAPEX/OPEX, studios, RH, simulcast, feuille de route |
| Encadreur | Joses Jean Baptiste | Supervision et validation |

## Couverture des exigences

| Réf. | Exigence | Semaines | Livrable |
| --- | --- | --- | --- |
| E1 | Inventorier l’état des lieux technique des stations analogiques | S3–S6 | Base de données et état des lieux |
| E2 | Analyser la norme ATSC adoptée par Haïti et ses implications | S2, S6 | Norme numérique ATSC |
| E3 | Concevoir l’architecture TNT et choisir SFN ou MFN | S8–S9 | Matrice SFN/MFN et architecture retenue |
| E4 | Évaluer infrastructures, sites, équipements et formation | S10–S14 | Besoins en infrastructures et équipements ; plan de formation |
| E5 | Configurer les multiplex, proposer couverture, adaptation des studios et liaisons STL | S10–S13 | Cartes de couverture, plan de multiplex, chaîne de diffusion |
| E6 | Estimer CAPEX/OPEX pour diffuseurs et État | S15 | Tableau CAPEX/OPEX |
| E7 | Proposer feuille de route et calendrier réaliste | S17 | Feuille de route |
| E8 | Identifier contraintes réglementaires et accompagnement | S13–S16 | Mécanismes d’accompagnement |
| E9 | Définir simulcast et calendrier de basculement progressif | S17 | Calendrier de basculement |

## Plan hebdomadaire détaillé

| Sem. | Étape / exigences | Livrable principal | R1 — Radio | R2 — Terrain | R3 — ATSC | R4 — Économie |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | Lancement et cadrage | Plan validé ; lettres envoyées | Coordination ; choix des outils QGIS, Radio Mobile, CloudRF | Lettres d’introduction ; rendez-vous CONATEL et TNH | Collecte normes ATSC et recommandations UIT | Décret du Moniteur et textes réglementaires |
| S2 | Bibliographie et méthodologie ; E2 | Bibliographie commentée ; plan du rapport | Modèles Longley-Rice et UIT-R P.1546 | Fiches d’enquête et questionnaire CONATEL/TNH | Synthèse ATSC : 8-VSB, canal 6 MHz | Synthèse du cadre légal et institutionnel |
| S3 | Prise de contact et collecte ; E1, E8 | Premières fiches stations ; notes de rencontre | Données topographiques et de population | Rencontre CONATEL ; visites des stations | Paramètres techniques à relever | Rédaction du contexte institutionnel |
| S4 | Inventaire des stations (1) ; E1 | Base de données partielle | Cartographie des sites connus (QGIS) | Visites de terrain | Saisie et vérification des données techniques | État des studios et ressources humaines |
| S5 | Inventaire des stations (2) ; E1 | Base complète ; point n°1 avec l’encadreur | Intégration de la base à la carte | Relances ; préparation du point encadreur | Consolidation de l’état technique | Synthèse de l’état des lieux, partie 1 |
| S6 | Classement des stations et ATSC ; E1, E2 | Groupes de stations ; chapitre « Normes » | Station représentative par groupe | Données manquantes ; hypothèses documentées | Chapitre ATSC et implications | État des lieux, partie 2 |
| S7 | Référence TNH ; E3 à E7 | Fiche d’étude TNH ; leçons apprises | Visite TNH : émission et RF | Organisation de la visite ; compte rendu | Visite TNH : multiplex, encodage, STL | Visite TNH : coûts et exploitation |
| S8 | Critères SFN/MFN ; E3 | Grille de critères pondérée | Scénarios et paramètres de simulation | Cas comparables (Caraïbes, pays voisins) | Critères et pondération de la matrice | Critères de coût et de réglementation |
| S9 | Matrice SFN vs MFN et choix ; E3 | Matrice et justification ; point n°2 | Critères de couverture et de relief | Sources ; relecture de la justification | Remplissage de la matrice ; choix de l’architecture | Coûts et faisabilité ; préparation du point |
| S10 | Modélisation de couverture (1) ; E4, E5 | Modèle configuré ; sites candidats | Configuration des simulations ; ERP et bilan de liaison | Validation des sites (accès, énergie) | Niveaux de champ requis et marges ATSC | Contraintes d’implantation |
| S11 | Simulations de couverture (2) ; E5 | Cartes de couverture par scénario | Simulations par scénario ; population couverte | Comparaison avec le terrain | Interférences ; si SFN, synchronisation et intervalle de garde | Population couverte avec R1 |
| S12 | Résultats et plan de multiplex ; E5 | Plan de multiplex ; couverture retenue | Finalisation des cartes ; analyse de sensibilité | Méthodologie de simulation | Multiplex (~19,39 Mbit/s) ; association des programmes | Impacts pour les diffuseurs |
| S13 | Équipements, STL et studios ; E4, E5 | Liste d’équipements ; point n°3 | Spécification émetteurs et antennes | Prix indicatifs auprès des fournisseurs | Liaisons STL et chaîne de diffusion | Adaptation des studios au numérique |
| S14 | Infrastructures et ressources humaines ; E4 | Besoins en infrastructure ; plan de formation | Énergie et secours (groupes, onduleurs) | Validation des hypothèses avec TNH et stations | Pylônes, abris, supervision | Plan de formation des ressources humaines |
| S15 | Évaluation technico-économique ; E6 | Tableau CAPEX/OPEX | Quantités d’équipements | Vérification des prix | Chiffrage réseau et diffusion | Modèle de coûts (diffuseurs et État) |
| S16 | Réglementation et accompagnement ; E8 | Mécanismes d’accompagnement proposés | Relecture de cohérence technique | Validation informelle avec CONATEL | Paramètres techniques à réglementer | Contraintes réglementaires et accompagnement |
| S17 | Stratégie de transition ; E7, E9 | Calendrier de basculement ; feuille de route | Phases par zone de couverture | Consultation CONATEL et TNH | Simulcast technique (canaux, fréquences temporaires) | Rédaction de la feuille de route |
| S18 | Intégration et relecture ; toutes les exigences | Rapport complet, version 1 ; point n°4 | Intégration des chapitres, cartes et figures | Relecture de forme ; bibliographie | Cohérence technique ; annexes | Résumé, conclusion, recommandations |

## Marge et finalisation

| Semaines | Étape | Livrable / objectif |
| --- | --- | --- |
| S19–S20 | Corrections | Corrections demandées par l’encadreur |
| S21–S22 | Version finale | Version finale, annexes, relecture croisée |
| S23–S24 | Soutenance et dépôt | Préparation de la soutenance et dépôt avant l’échéance officielle |

Si le démarrage est retardé, seules ces semaines de marge se réduisent. La date de démarrage sera communiquée ultérieurement ; aucune date calendaire n’est préremplie.

## Jalons de validation

| Rencontre | Semaine | Objet |
| --- | --- | --- |
| n°1 | S5 | État des lieux, données collectées et classification des stations |
| n°2 | S9 | Architecture réseau, choix SFN/MFN et paramètres de simulation |
| n°3 | S13 | Couverture radioélectrique, plan de multiplex et chaîne de diffusion |
| n°4 | S18 | Rapport complet, version 1, et préparation de la soutenance |

## Risques et mesures

| Risque | Mesure prévue |
| --- | --- |
| Données techniques difficiles à obtenir | Lettres d’introduction dès S1, relances, sources publiques et hypothèses documentées |
| Réponses tardives de CONATEL ou TNH | Contacts anticipés et travail parallèle sur les parties indépendantes |
| Périmètre trop large | Classification en groupes et étude détaillée d’une station représentative par groupe |
| Démarrage retardé | Démarrer sans attendre ; réduire uniquement la marge S19–S24 |

## Règles de fonctionnement du groupe

- Au moins une réunion interne par semaine.
- Mise à jour régulière des documents partagés.
- Traçabilité des sources et documentation de toutes les hypothèses.
- Rédaction progressive au fil des semaines.
- Relecture croisée de chaque chapitre par au moins un autre membre.
- Validation collective des choix majeurs : problématique, architecture, simulations, scénario de migration et rapport final.
