# Phase 2 — Définition du projet de migration TNT, Port-au-Prince

Version du 4 décembre 2026 · document de travail · copie de travail : [Claude Docs](https://claude.ai/artifact/CNqJFoUqb8Di9Wo1CiAdTD)

## Objet et statut

Ce document définit le projet de migration des stations analogiques de Port-au-Prince vers la TNT, dont le PFE doit concevoir le plan. Il fixe le contexte, les acteurs, les objectifs, les standards exigés et le découpage du travail (WBS). Il en déduit les besoins, la répartition du budget, les dépendances, les contraintes, les critères de succès et les risques.

Sa base est l’énoncé officiel du projet de sortie, remis par la coordination de la filière Génie des Systèmes Électriques et Mécaniques de la Faculté des Sciences (UEH). Il est intitulé « Étude et conception d’un plan de migration des stations de télévision émettant en ondes claires dans la zone métropolitaine de Port-au-Prince, sur des plateformes numériques ».

| Élément | Ce que fixe l’énoncé |
| --- | --- |
| Livrable attendu | Une étude complète et opérationnelle du plan de migration, avec des solutions techniques, économiques et réglementaires adaptées au contexte haïtien |
| Exigences | Huit exigences du cahier des charges et une stratégie de transition avec simulcast, soit E1 à E9 du plan de travail |
| Encadrement | Professeur Joses Jean Baptiste, coordonnateur de la filière |
| Délai | Six mois à compter de la réception de l’énoncé ; la date de réception n’est pas encore communiquée, d’où les semaines relatives S1–S24 |

C’est une version préliminaire, cohérente avec la [phase préalable et démarrage](11-phase-1-prealable-et-demarrage.md). Les quantités, durées et montants qui dépendent de l’inventaire (E1) et du chiffrage (E6) sont marqués « à établir ».

## Contexte d’exécution

Le projet s’exécute dans un cadre légal déjà posé mais peu appliqué : la norme ATSC est adoptée depuis 2013, le décret de migration est publié en 2026, et la mise en œuvre « traîne », selon l’énoncé. L’échéance pèse sur tout le reste : la diffusion analogique doit s’arrêter au plus tard le 30 septembre 2027 (décret, art. 54).

| Dimension | Situation | Source |
| --- | --- | --- |
| Institutions | Comité interministériel de migration vers la télévision numérique (CIMTN) créé par arrêté en juillet 2013 ; norme américaine ATSC adoptée pour la TNT en ondes claires | Énoncé |
| Décret | Décret du 27 mars 2026 portant migration de la télévision analogique vers la TNT, publié au *Moniteur*, Spécial n° 17, du 31 mars 2026 ([fiche de référence](16-decret-migration-tnt.md)). Simulcast pendant une période de transition, puis extinction progressive selon un calendrier du MTPTC, sur proposition du CONATEL | Décret, art. 52 à 54 |
| Échéance | Fin de la diffusion analogique au plus tard le 30 septembre 2027 | Décret, art. 54 |
| Parc concerné | Une trentaine de stations dans le département de l’Ouest, pour la plupart analogiques en norme NTSC, concentrées dans la zone métropolitaine | Énoncé |
| Modèle de diffusion | Licences d’opérateurs de diffusion attribuées par appel d’offres (décret, art. 9 et 24) ; 2 ou 3 plateformes annoncées par la presse ; appels d’offres non publiés | Décret ; phase 1 (Rezo Nòdwès) |
| Environnement physique | Topographie de Port-au-Prince (plaine, mornes) qui oriente le choix SFN ou MFN ; énergie peu fiable : 41 % des ménages avaient l’électricité en 2016-2017 | Énoncé, phase 1 (EMMUS-VI) |
| Sécurité | L’accès aux sites d’émission dépend de la situation sécuritaire | Phase 1 |

Le texte du décret a été lu : signé le 27 mars 2026, il est publié au *Moniteur* le 31 mars 2026. La version de la norme (ATSC 1.0 ou 3.0) n’y figure pas : elle sera précisée par circulaire du CONATEL (art. 7).

## Acteurs et parties prenantes

Quatorze acteurs sont concernés. Les acteurs exécutent ou décident ; les autres parties prenantes subissent ou influencent la migration sans la conduire. L’étude doit les consulter dans cet ordre : CONATEL et chaînes d’abord, car ils détiennent les données de l’inventaire (E1).

| Acteur | Type | Rôle dans la migration | Attente principale |
| --- | --- | --- | --- |
| État haïtien | Acteur | Fixe le cadre par décret, décide du financement public et de l’aide aux ménages | Extinction tenue au 30 septembre 2027, coût public maîtrisé |
| CIMTN | Acteur | Comité interministériel créé en 2013 pour piloter la migration | Coordination entre ministères |
| CONATEL | Acteur | Régulateur : plan de fréquences, feuille de route, sélection des multiplex, licences 700 MHz | Calendrier respecté, spectre libéré |
| CNMP | Acteur | Conduit les appels d’offres publics des plateformes de multiplex | Procédures régulières |
| Opérateurs de multiplex | Acteur | Déploient émetteurs, sites et liaisons ; vendent la capacité aux chaînes | Rentabilité de la concession |
| Chaînes de télévision | Acteur | Adaptent studios et liaisons STL, louent une capacité de multiplex | Garder leur audience à un coût supportable |
| Fournisseurs d’équipements | Acteur | Livrent émetteurs, antennes, encodeurs, décodeurs | Commandes et délais clairs |
| Équipe d’étude et encadreur | Acteur | Conçoivent le plan de migration (le PFE) | Plan validé dans les six mois |
| Ménages téléspectateurs | Partie prenante | S’équipent d’un récepteur ATSC ou d’un décodeur | Garder la télévision gratuite sans dépense excessive |
| TNH | Partie prenante | Diffuseur public, référence technique (visite prévue en S7) | À recueillir |
| Opérateurs mobiles | Partie prenante | Acheteurs potentiels des licences 700 MHz | Accès au spectre libéré |
| Bailleurs de fonds | Partie prenante | Financement possible de l’aide aux ménages (hypothèse) | Aide ciblée et suivie |
| Annonceurs | Partie prenante | Financent les chaînes par la publicité | Audience maintenue pendant la transition |
| Câble, satellite, internet | Partie prenante | Alternatives à la TNT gratuite | Concurrence équitable |

Les attentes sont des hypothèses de travail : elles seront confirmées lors des enquêtes auprès des stations et des institutions (E1, S3–S6).

*Matrice pouvoir / intérêt — placement proposé par zone, à confirmer par les enquêtes.*

| | Intérêt faible | Intérêt élevé |
| --- | --- | --- |
| **Pouvoir élevé** | **Satisfaire** : CNMP, bailleurs de fonds, opérateurs mobiles | **Gérer de près** : État haïtien, CIMTN, CONATEL, chaînes de télévision, opérateurs de multiplex |
| **Pouvoir faible** | **Surveiller** : annonceurs ; câble, satellite, internet | **Tenir informés** : ménages téléspectateurs, TNH, fournisseurs d’équipements, équipe d’étude et encadreur |

Les acteurs à gérer de près sont ceux qui décident du calendrier ou détiennent les données ; les ménages ont peu de pouvoir sur la migration mais la subissent directement, d’où l’information du public (lot 5.4).

## Objectifs à atteindre

L’objectif central est que toutes les stations de la zone métropolitaine diffusent en ATSC avant le 30 septembre 2027, sans que les foyers équipés perdent la télévision gratuite. Les douze objectifs ci-dessous le déclinent. Chacun a un indicateur mesurable ; seules les cibles fixées par une source sont chiffrées, les autres seront arrêtées par l’exigence indiquée.

| Réf. | Type | Objectif | Indicateur | Cible | Exigence |
| --- | --- | --- | --- | --- | --- |
| ST1 | Stratégique | Tenir l’échéance légale | Part des stations de la zone qui émettent en numérique | 100 % au 30 septembre 2027 (décret) | E7, E9 |
| ST2 | Stratégique | Libérer le dividende numérique | Canaux 52 à 69 (bande 700 MHz) libres de toute émission TV | À l’extinction (CONATEL) | E5 |
| ST3 | Stratégique | Mutualiser la diffusion | Nombre de multiplex desservant la zone | 2 à 3 plateformes annoncées | E3, E5 |
| ST4 | Stratégique | Maintenir la diversité des chaînes | Part des chaînes actuelles encore diffusées après l’extinction | À fixer (E8) | E8 |
| OP1 | Opérationnel | Couvrir la population de la zone | Part de la population de la zone desservie par le signal numérique | À fixer (E5, simulations S10–S13) | E3, E5 |
| OP2 | Opérationnel | Organiser le simulcast | Calendrier de bascule par zone publié, durée de simulcast fixée | Avant le début de la diffusion numérique | E9 |
| OP3 | Opérationnel | Adapter studios et liaisons | Chaînes dotées d’une chaîne de production numérique et d’une liaison STL | Toutes les chaînes inventoriées | E4, E5 |
| OP4 | Opérationnel | Former le personnel | Techniciens formés par station | À fixer (plan de formation E4) | E4 |
| OP5 | Opérationnel | Informer le public | Campagne d’information lancée avant l’extinction de chaque zone | Délai à fixer (E9) | E9 |
| FI1 | Financier | Chiffrer l’investissement et l’exploitation | CAPEX et OPEX par diffuseur et pour l’État | Tableau complet en S15 | E6 |
| FI2 | Financier | Cibler l’aide aux ménages | Part des décodeurs remis à des foyers qui en ont besoin | Mieux que le Mexique, où 54,88 % ne l’étaient pas (IFT) | E6, E8 |
| FI3 | Financier | Rendre l’accès au multiplex supportable | Tarif d’accès comparé aux revenus d’une petite chaîne | À fixer (E6, E8) | E6, E8 |

Un treizième objectif est académique : remettre l’étude complète, exigences E1 à E9, dans les six mois fixés par l’énoncé.

## Standards et exigences

Le plan de migration doit satisfaire les neuf exigences de l’énoncé en respectant trois familles de standards : la norme ATSC, le cadre réglementaire haïtien et des critères de qualité de service à fixer pendant l’étude.

### Cahier des charges

| Exigence | Ce que demande l’énoncé | Livrable du plan de travail |
| --- | --- | --- |
| E1 | Inventorier l’état des lieux technique des stations analogiques concernées | Base de données et état des lieux |
| E2 | Analyser les spécifications de la norme ATSC adoptée et ses implications pour les stations existantes | Norme numérique ATSC |
| E3 | Concevoir une architecture TNT adaptée à la topographie et à la densité de population : SFN ou MFN ? | Matrice SFN/MFN et architecture retenue |
| E4 | Évaluer les besoins en infrastructure, sites, équipements de production, de liaison et de diffusion, et en formation | Besoins en infrastructures et équipements ; plan de formation |
| E5 | Configurer les multiplex, proposer la couverture radioélectrique, l’adaptation des studios et les liaisons STL | Cartes de couverture, plan de multiplex et chaîne de diffusion |
| E6 | Estimer les coûts d’investissement et de fonctionnement pour les diffuseurs et pour l’État | Tableau CAPEX/OPEX |
| E7 | Proposer une feuille de route et un calendrier de mise en œuvre réaliste | Feuille de route |
| E8 | Identifier les contraintes réglementaires et proposer des mécanismes d’accompagnement | Mécanismes d’accompagnement |
| E9 | Proposer une stratégie de transition avec simulcast et un calendrier de basculement progressif | Calendrier de basculement |

### Standards exigés

| Famille | Standard ou référence | Ce qu’il impose | État |
| --- | --- | --- | --- |
| Technique | Norme ATSC adoptée par Haïti | Canal de 6 MHz ; 19,39 Mbit/s en ATSC 1.0, soit un programme HD et plusieurs SD par canal | Version 1.0 ou 3.0 à préciser par circulaire du CONATEL (décret, art. 7) ; les deux ne sont pas compatibles (E2) |
| Technique | Réception | Les téléviseurs NTSC actuels exigent un décodeur ATSC | Part du parc déjà compatible à mesurer |
| Réglementaire | Décret du 27 mars 2026 | Simulcast, puis extinction progressive au plus tard le 30 septembre 2027 ; stations existantes converties en éditeurs de service ; licences d’opérateurs par appel d’offres | Texte lu ; textes d’application attendus (voir la [fiche de référence](16-decret-migration-tnt.md)) |
| Réglementaire | Plan de fréquences (décret, art. 8) | Canaux 2 à 19 (VHF 2–13, UHF 14–19) pour la TNT en clair ; canaux 20 à 50 pour la télévision cryptée et le mobile ; bande 700 MHz (698–806 MHz) réservée au mobile | Assignations du CONATEL à obtenir |
| Réglementaire | Cahier des charges des appels d’offres multiplex | Obligations de couverture, tarifs d’accès, durée des concessions | Non publié |
| Qualité de service | Seuil de réception et taux de couverture | Niveau de champ minimal et part de la population desservie | À fixer en E5 à partir de la version ATSC retenue |
| Qualité de service | Continuité de service | Alimentation de secours des émetteurs | Durée d’autonomie à fixer (S14) |

Tant que la version ATSC n’est pas connue, l’étude compare les deux : le choix change le débit par canal, les décodeurs à distribuer et le coût des émetteurs.

## WBS : découpage du travail

Le projet se découpe en six lots et 31 lots de travail. Le premier, Études et conception, est exactement le périmètre du PFE : un lot de travail par exigence E1 à E9. Les lots 2 à 6 sont exécutés par l’État, le CONATEL, les opérateurs et les chaînes ; le PFE les planifie sans les réaliser.

```mermaid
flowchart TB
    R["Migration TNT, Port-au-Prince"]
    R --> L1["<b>1. Études et conception</b> (périmètre du PFE)<br/>1.1 Inventaire des stations — E1<br/>1.2 Analyse de la norme ATSC — E2<br/>1.3 Architecture SFN/MFN — E3<br/>1.4 Besoins et formation — E4<br/>1.5 Multiplex et couverture — E5<br/>1.6 Chiffrage CAPEX/OPEX — E6<br/>1.7 Feuille de route — E7<br/>1.8 Accompagnement — E8<br/>1.9 Simulcast et bascule — E9"]
    R --> L2["<b>2. Cadre et pilotage</b><br/>2.1 Textes d’application<br/>2.2 Appels d’offres multiplex<br/>2.3 Licences 700 MHz<br/>2.4 Fonds d’accompagnement<br/>2.5 Pilotage du programme"]
    R --> L3["<b>3. Réseau de diffusion</b><br/>3.1 Sites et pylônes<br/>3.2 Énergie de secours<br/>3.3 Émetteurs et antennes<br/>3.4 Encodage et multiplexage<br/>3.5 Mise en service"]
    R --> L4["<b>4. Production et liaisons</b><br/>4.1 Studios numériques<br/>4.2 Liaisons STL<br/>4.3 Formation des techniciens"]
    R --> L5["<b>5. Réception des ménages</b><br/>5.1 Ciblage des foyers aidés<br/>5.2 Achat des décodeurs<br/>5.3 Distribution des décodeurs<br/>5.4 Information du public"]
    R --> L6["<b>6. Simulcast et extinction</b><br/>6.1 Simulcast<br/>6.2 Bascule par zone<br/>6.3 Extinction analogique<br/>6.4 Libération 700 MHz<br/>6.5 Bilan et clôture"]
    classDef pfe stroke-width:3px
    class L1 pfe
```

*Six lots couvrent la migration ; le PFE livre le premier.*

Le découpage suit les règles du PMI. Il est orienté livrables : chaque lot de travail produit un résultat vérifiable. Il respecte la règle des 100 % : tout le travail de la migration figure dans un lot, et rien d’autre. Le code de chaque lot de travail (1.1, 3.4…) sert de référence dans le dictionnaire, le budget et les dépendances.

## Dictionnaire WBS : délais, matériel et profils

Les délais du lot 1 sont ceux du plan de travail (semaines S1–S24) ; ceux des lots 2 à 6 sont des fenêtres placées avant l’extinction du 30 septembre 2027, car aucune durée officielle n’est publiée. Les quantités de matériel viendront de l’inventaire (E1) et du dimensionnement (E4, E5).

| Code | Livrable | Exécutant | Délai | Matériel | Profils |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Base de données des stations et état des lieux | Équipe PFE (R2, R3) | S3–S6 | Questionnaire, tableur, base de données | Enquêteur, ingénieur broadcast |
| 1.2 | Analyse ATSC 1.0 / 3.0 et implications | Équipe PFE (R3) | S2, S6 | Normes ATSC | Ingénieur télécoms |
| 1.3 | Matrice SFN/MFN et architecture retenue | Équipe PFE (R1, R3) | S8–S9 | QGIS, modèle numérique de terrain | Ingénieur radio, géomaticien |
| 1.4 | Besoins en infrastructures et plan de formation | Équipe PFE (R1, R4) | S10–S14 | Fiches techniques d’équipements | Ingénieur broadcast, formateur |
| 1.5 | Plan de multiplex, cartes de couverture, chaîne de diffusion | Équipe PFE (R1, R3) | S10–S13 | Radio Mobile, CloudRF, QGIS | Ingénieur radio |
| 1.6 | Tableau CAPEX/OPEX | Équipe PFE (R4) | S15 | Tableur, devis fournisseurs | Économiste |
| 1.7 | Feuille de route | Équipe PFE (R4) | S17 | Outil de planification | Chef de projet |
| 1.8 | Mécanismes d’accompagnement | Équipe PFE (R4) | S13–S16 | Textes réglementaires | Juriste télécoms, économiste |
| 1.9 | Stratégie de simulcast et calendrier de bascule | Équipe PFE (R4) | S17 | Résultats de 1.5 et 1.6 | Chef de projet, ingénieur radio |
| 2.1 | Arrêtés et règlements d’application du décret | État, CONATEL | Avant 2.2 | — | Juriste télécoms |
| 2.2 | Opérateurs de multiplex sélectionnés | CONATEL, CNMP | Avant le déploiement (lot 3) | Cahier des charges | Acheteur public, ingénieur télécoms |
| 2.3 | Licences 700 MHz attribuées | CONATEL | Après l’extinction (6.3) pour l’usage | — | Économiste du spectre, juriste |
| 2.4 | Fonds et règles d’accompagnement | État, bailleurs | Avant le lot 5 | — | Économiste, gestionnaire de fonds |
| 2.5 | Tableau de bord du programme | CIMTN, CONATEL | Toute la durée | Outil de suivi | Chef de programme |
| 3.1 | Sites et pylônes prêts | Opérateurs de multiplex | Après 2.2 | Pylônes, abris, clôtures | Génie civil, ingénieur radio |
| 3.2 | Alimentation de secours installée | Opérateurs de multiplex | Avec 3.1 | Groupes électrogènes, onduleurs, solaire | Électricien, ingénieur énergie |
| 3.3 | Émetteurs et antennes installés | Opérateurs de multiplex | Après 3.1 | Émetteurs ATSC, antennes, câbles | Technicien d’émission |
| 3.4 | Tête de réseau opérationnelle | Opérateurs de multiplex | Avec 3.3 | Encodeurs, multiplexeurs | Ingénieur broadcast |
| 3.5 | Réseau mis en service et mesuré | Opérateurs, CONATEL | Avant 6.1 | Mesureur de champ, analyseur | Technicien de mesure |
| 4.1 | Studios en production numérique | Chaînes | Avant 6.1 | Caméras, régie, serveurs numériques | Technicien vidéo |
| 4.2 | Liaisons STL en service | Chaînes ou opérateurs | Avant 3.5 | Faisceaux hertziens ou fibre | Ingénieur transmission |
| 4.3 | Techniciens formés | Chaînes, fournisseurs | Avant 3.5 | Supports de formation | Formateur |
| 5.1 | Liste des foyers éligibles | État | Avant 5.2 | Données de recensement | Statisticien, travailleur social |
| 5.2 | Décodeurs achetés | État, bailleurs | Après 5.1 | Décodeurs ATSC | Acheteur public, logisticien |
| 5.3 | Décodeurs remis | État, partenaires | Pendant 6.1 | Points de distribution | Logisticien, agents de terrain |
| 5.4 | Campagne d’information diffusée | État, CONATEL, chaînes | Avant et pendant 6.1 | Spots, affiches, centre d’appel | Communicant |
| 6.1 | Simulcast en cours | Chaînes, opérateurs | Durée à fixer (E9) | Émetteurs analogiques et numériques | Techniciens d’émission |
| 6.2 | Bascules réalisées zone par zone | CONATEL | Calendrier E9 | — | Chef de projet |
| 6.3 | Analogique éteint | CONATEL | Au plus tard le 30 septembre 2027 | — | Contrôleur du spectre |
| 6.4 | Bande 700 MHz libérée | CONATEL | Après 6.3 | Équipement de contrôle du spectre | Contrôleur du spectre |
| 6.5 | Bilan de la migration | CIMTN | Après 6.3 | — | Chef de programme |

Les membres R1 à R4 indiqués pour le lot 1 suivent les domaines du plan de travail ; le détail semaine par semaine est dans la planification déjà faite.

## Répartition de l’enveloppe budgétaire

Le WBS permet de répartir l’enveloppe par lot et par payeur, mais pas encore en montants : aucun prix ni quantité n’est connu avant S13–S15. On fixe donc, pour chaque lot, qui paie, la nature du coût et ce qui le fait varier ; le chiffrage E6 (S15) remplira la colonne Montant.

| Lot | Payeur pressenti | Nature | Ce qui fait varier le coût | Montant |
| --- | --- | --- | --- | --- |
| 1. Études et conception | Équipe PFE, université | Frais d’étude (déplacements, logiciels) | Nombre de stations visitées | À établir |
| 2. Cadre et pilotage | État, CONATEL | Fonctionnement | Durée du programme | À établir (S15) |
| 3. Réseau de diffusion | Opérateurs de multiplex | Investissement et exploitation | Nombre de sites, d’émetteurs et de multiplex ; choix SFN ou MFN | À établir (S13–S15) |
| 4. Production et liaisons | Chaînes, ou opérateurs pour les STL | Investissement | Nombre de chaînes et état de leurs studios (inventaire E1) | À établir (S13) |
| 5. Réception des ménages | État, bailleurs éventuels | Aide sociale | Nombre de foyers ciblés, prix local d’un décodeur | Formule ci-dessous |
| 6. Simulcast et extinction | Chaînes et opérateurs | Exploitation en double | Durée du simulcast (E9) | À établir (S15, S17) |

Le coût total se construit lot par lot, avec les quantités issues de E1, E4 et E5 :

```math
C_{\text{total}} = C_1 + C_2 + \underbrace{N_{\text{sites}} \, C_{\text{site}} + N_{\text{ém}} \, C_{\text{ém}} + N_{\text{mux}} \, C_{\text{tête}}}_{\text{lot 3}} + \underbrace{\sum_{k=1}^{N_{\text{chaînes}}} \left( C_{\text{studio},k} + C_{\text{STL},k} \right)}_{\text{lot 4}} + \underbrace{N_{\text{foyers}} \left( P_{\text{déc}} + C_{\text{distrib}} \right)}_{\text{lot 5}} + \underbrace{D_{\text{simulcast}} \, C_{\text{double}}}_{\text{lot 6}}
```

Deux leviers réduisent l’enveloppe dès la conception. Le choix SFN ou MFN (E3) fixe le nombre de sites et d’émetteurs. Le ciblage des foyers (lot 5) fixe le poste social, le plus incertain. Le principe de financement retenu en phase 1 demeure : l’infrastructure est payée par les tarifs des multiplex, l’aide aux ménages par les recettes 700 MHz, ce qui reste une hypothèse à tester.

## Étude d’impact : dépendances

Le chemin critique part des textes d’application et de la sélection des multiplex : tant que les appels d’offres ne sont pas lancés, aucun site ni émetteur ne peut être déployé, et tout retard s’y reporte directement sur l’extinction du 30 septembre 2027. Les chaînes et l’aide aux ménages courent en parallèle, mais doivent être prêtes à la mise en service et au simulcast.

```mermaid
flowchart TB
    S1["2.1 Textes d’application"] --> S2["2.2 Sélection des multiplex"]
    S2 --> S3["3.1–3.4 Réseau de diffusion"]
    S3 --> S4["3.5 Mise en service"]
    S4 --> S5["6.1 Simulcast"]
    S5 --> S6["6.2 Bascule par zone"]
    S6 --> S7["6.3 Extinction analogique<br/><b>au plus tard le 30 sept. 2027</b>"]
    S7 --> S8["6.4 Libération 700 MHz"]
    E["Lot 1 · étude du PFE<br/>architecture, couverture, coûts,<br/>calendrier — exigences E1 à E9"] -.-> S2
    C["4.1–4.3 Chaînes prêtes<br/>studios, STL, formation"] --> S4
    S1 --> F["2.4 Fonds d’accompagnement"]
    F --> M1["5.1 Ciblage des foyers"]
    M1 --> M2["5.2–5.3 Décodeurs remis"]
    M2 --> S5
    I["5.4 Information du public"] --> S6
    classDef critique stroke-width:3px
    class S1,S2,S3,S4,S5,S6,S7,S8 critique
```

*Chemin critique (cadres épais) : multiplex, réseau, simulcast, extinction. Flèche pleine : doit être fini avant ; pointillés : l’étude alimente la décision.*

### Dépendances externes

| Dépendance | Lots touchés | Impact si elle manque | Parade à étudier |
| --- | --- | --- | --- |
| Circulaire du CONATEL fixant la version ATSC | 1.2, 2.1, 5.2 | Mauvais choix d’émetteurs et de décodeurs | Comparer ATSC 1.0 et 3.0 jusqu’à confirmation |
| Calendrier des appels d’offres (CONATEL, CNMP) | 2.2, puis tout le chemin critique | Extinction intenable à la date prévue | Bascule par zone, report négocié de la seule zone en retard |
| Données des stations | 1.1, puis tout le lot 1 | Dimensionnement et coûts fondés sur des hypothèses | Lettres dès S1, sources publiques, hypothèses documentées |
| Financement de l’aide aux ménages | 2.4, lot 5 | Foyers privés de signal à l’extinction | Ciblage strict, appel aux bailleurs |
| Livraison des équipements importés | 3.3, 3.4, 5.2 | Mise en service retardée | Commandes dès la sélection des opérateurs |
| Énergie et sécurité des sites | 3.1, 3.2, 6.1 | Interruptions de diffusion | Alimentation de secours, sites accessibles |

Le lot 1 n’est sur aucun chemin critique de l’État : ses résultats éclairent la sélection des multiplex (pointillés) et le fonds d’accompagnement, mais ne les bloquent pas. Les délais entre lots seront datés dans la feuille de route (E7).

## Contraintes, critères de succès et risques

La contrainte qui domine est le temps : moins de dix mois séparent ce document de l’extinction, et les appels d’offres ne sont pas lancés. Les trois risques à traiter en priorité en découlent : retard des multiplex, financement de l’aide, foyers privés de signal.

### Contraintes de réalisation

| Type | Contrainte | Conséquence pour le plan |
| --- | --- | --- |
| Délai | Extinction au plus tard le 30 septembre 2027 ; étude remise six mois après réception de l’énoncé | Le plan doit tenir dans une fenêtre fixe ; la marge porte sur le simulcast |
| Réglementaire | Norme ATSC ; canaux 2 à 19 pour la TNT en clair, 20 à 50 pour la télévision cryptée et le mobile, 700 MHz réservée au mobile (décret, art. 8) | Le plan de multiplex se fait dans les canaux 2 à 19 |
| Technique | Versions ATSC 1.0 et 3.0 incompatibles ; topographie de la zone | Dimensionnement en deux variantes tant que la version n’est pas confirmée |
| Énergie | 41 % des ménages avaient l’électricité en 2016-2017 (EMMUS-VI) | Chaque site prévoit une alimentation de secours |
| Sécurité | Accès aux sites et aux stations dépendant de la situation sécuritaire | Sites candidats doublés, visites planifiées avec marge |
| Financière | Aucune enveloppe publique annoncée par le décret | Le plan propose des sources, sans présumer d’un budget |
| Académique | Données des stations non publiques ; moyens d’une équipe étudiante | Hypothèses documentées là où les données manquent |

### Critères de succès

Le projet de migration sera réussi si :

1. toutes les stations de la zone émettent en ATSC et l’analogique est éteint au plus tard le 30 septembre 2027 (ST1) ;
2. le taux de couverture fixé en E5 est atteint et mesuré à la mise en service (OP1) ;
3. les foyers ciblés ont reçu leur décodeur avant la bascule de leur zone (FI2, OP5) ;
4. les chaînes inventoriées restent diffusées après l’extinction, sauf choix de leur part (ST4) ;
5. la bande 700 MHz est libre de toute émission télévisée (ST2).

L’étude, elle, sera réussie lorsque ses neuf livrables auront été approuvés par l’encadreur, aux rencontres S5, S9, S13 et S18.

### Risques potentiels

| Réf. | Risque | Réponse proposée |
| --- | --- | --- |
| RQ1 | Appels d’offres des multiplex lancés trop tard | Bascule par zone, en commençant par la zone la plus prête |
| RQ2 | Report de l’extinction, comme en République dominicaine | Calendrier par zone qui reste valable si la date bouge |
| RQ3 | Foyers privés de signal à l’extinction | Décodeurs ciblés et information avant chaque bascule |
| RQ4 | Aide aux ménages sans financement | Recettes 700 MHz et bailleurs, à chiffrer en E6 |
| RQ5 | Petites chaînes exclues par le tarif d’accès | Tarif plafonné ou fonds de transition (E8) |
| RQ6 | Version ATSC confirmée tardivement | Étude des deux variantes jusqu’à confirmation |
| RQ7 | Coupures d’énergie et insécurité sur les sites | Alimentation de secours, sites accessibles |
| RQ8 | Données des stations inaccessibles pour l’étude | Lettres dès S1, relances, hypothèses documentées |
| RQ9 | Contestation juridique du décret | Suivi de la position des diffuseurs et des recours |
| RQ10 | Livraison tardive des équipements importés | Commandes dès la sélection des opérateurs |

La matrice ci-dessous place ces risques par probabilité et par impact. C’est une évaluation proposée, à valider en équipe.

*Évaluation proposée, à valider en équipe — placement par zone, sans score.*

| | Probabilité faible | Probabilité élevée |
| --- | --- | --- |
| **Impact élevé** | **Surveiller** : RQ5 Petites chaînes exclues ; RQ6 Version ATSC confirmée tard ; RQ9 Contestation du décret | **Agir en priorité** : RQ1 Appels d’offres multiplex tardifs ; RQ3 Foyers privés de signal ; RQ4 Aide aux ménages sans financement |
| **Impact modéré** | **Suivre** : RQ2 Report de l’extinction ; RQ10 Livraison tardive des équipements | **Réduire** : RQ7 Énergie et insécurité des sites ; RQ8 Données des stations inaccessibles |

## Données à collecter et sources

Six données nouvelles s’ajoutent aux huit de la phase 1 pour fixer les cibles et les montants laissés ouverts ; le membre proposé suit le domaine que lui attribue le plan de travail.

- [ ] Assignations de fréquences du CONATEL dans les canaux 2 à 19 — R3
- [ ] Cahier des charges des appels d’offres multiplex : couverture exigée, tarifs, durée — R2
- [ ] Portée de la « période de simulcast de trois mois » du décret (art. 11) et calendrier d’arrêt (art. 54) — R4
- [ ] Seuil de réception et taux de couverture visés pour la version ATSC retenue — R1
- [ ] Prix et délais de livraison des émetteurs, encodeurs et liaisons STL — R3 et R4
- [ ] Critères d’éligibilité des foyers à l’aide, s’ils sont définis — R4

### Sources

Documents du projet : [énoncé du projet de sortie](10-enonce-du-projet.md) (coordination de la filière, UEH), plan de travail du PFE, [phase préalable et démarrage](11-phase-1-prealable-et-demarrage.md). Les faits extérieurs repris ici viennent des pages consultées pour la phase 1, au 4 décembre 2026 :

- Décret du 27 mars 2026 portant migration de la télévision analogique vers la télévision numérique terrestre, *Le Moniteur*, 181ᵉ année, Spécial n° 17, 31 mars 2026 (texte officiel lu le 8 décembre 2026, voir la [fiche de référence](16-decret-migration-tnt.md))
- [CONATEL — La transition de la télévision analogique vers la télévision numérique en Haïti](https://conatel.gouv.ht/node/103)
- [CONATEL — Plan stratégique pour la transition (réunion du 10 août 2016)](https://conatel.gouv.ht/node/231)
- [Le Nouvelliste — Publication du décret sur la migration vers la TNT](https://lenouvelliste.com/article/266087/le-decret-portant-sur-la-migration-de-la-television-analogique-vers-la-television-numerique-terrestre-en-haiti-enfin-publie)
- [Rezo Nòdwès — Le 30 septembre 2027, l’analogique s’éteint](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)
- [EMMUS-VI Haïti 2016-2017, rapport final](https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf)
- [IFT — Analyse du processus de transition à la TDT au Mexique](https://www.ift.org.mx/sites/default/files/conocenos/pleno/otrosdocumentos/adolfo-cuevas-teja/analisisdelprocesodetdtmexico0.pdf)
- [Diario Libre — Calendrier de l’extinction analogique en République dominicaine](https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201)
- [Wikipedia — ATSC standards](https://en.wikipedia.org/wiki/ATSC_standards)

Le WBS, le dictionnaire, les dépendances et les évaluations de risques sont des propositions de l’équipe d’étude, pas des données officielles.
