# Phase 4 — Exécution et suivi de l’étude TNT

Version du 6 décembre 2026 · document de travail, rédigé avant S1

## Objet et statut

Ce document fixe la façon dont le groupe conduira et suivra l’étude, de S1 à S24 : lancement, rôles, réunions, indicateurs, calendrier, risques, changements, qualité des livrables et communication. Il complète la [définition](12-phase-2-definition.md) (phase 2) et le plan de travail S1–S24, qui tient lieu de planification (phase 3).

Le suivi porte sur le **lot 1 du WBS, Études et conception**, c’est-à-dire le PFE lui-même : neuf exigences, E1 à E9, à livrer dans les six mois fixés par l’énoncé. Les lots 2 à 6 (cadre, réseau, studios, ménages, extinction) sont exécutés par l’État, le CONATEL, les opérateurs et les chaînes ; le groupe ne les suit pas.

Ce qui vient du plan de travail ou des décisions validées est repris tel quel. Le reste (seuils d’alerte, ordre du jour, listes de contrôle, registre des risques de l’étude) est une **proposition à valider en équipe**. La date de S1 n’est pas encore communiquée : toutes les échéances restent en semaines relatives.

| Élément | Ce qui est fixé | Source |
| --- | --- | --- |
| Périmètre suivi | Exigences E1 à E9 et leurs livrables | Énoncé, plan de travail |
| Durée | 24 semaines : S1–S18 de travail, S19–S24 de marge et finalisation | Plan de travail |
| Points de contrôle | Quatre rencontres avec l’encadreur en S5, S9, S13 et S18 | Plan de travail |
| Avancement | Exigences satisfaites sur 9 ; une exigence est satisfaite quand tous ses livrables liés sont approuvés par l’encadreur | Décisions validées |
| Outil de suivi | L’application du groupe, réservée aux membres connectés | Décisions validées |

## Lancement de l’exécution

L’exécution commence en S1, « Lancement et cadrage », dont le livrable est un plan validé et des lettres envoyées. La liste ci-dessous reprend les tâches S1 du plan et ajoute ce qu’il faut pour que le suivi fonctionne dès la première semaine.

| Action | Qui | Origine |
| --- | --- | --- |
| Communiquer la date de début de S1, qui date tout le calendrier | Groupe | Plan de travail |
| Tenir la réunion de lancement : relire ce document, valider les propositions marquées | Groupe, animée par R1 | Proposition |
| Choisir les outils QGIS, Radio Mobile et CloudRF | R1 | Plan, S1 |
| Envoyer les lettres d’introduction ; demander les rendez-vous CONATEL et TNH | R2 | Plan, S1 |
| Collecter les normes ATSC et les recommandations UIT | R3 | Plan, S1 |
| Rassembler le décret du *Moniteur* et les textes réglementaires | R4 | Plan, S1 |
| Créer les comptes des membres et de l’encadreur dans l’application | Responsable du projet | Décisions validées |
| Ouvrir le dossier partagé : sources, hypothèses, comptes rendus | R1 | Proposition |

Le compte responsable est créé ; les autres comptes se créent depuis la page Équipe, avec un mot de passe temporaire remis en main propre.

## Organisation et rôles

Chaque membre garde le domaine que lui attribue le plan de travail. Le responsable du projet, rôle de l’application, crée les tâches, gère la planification et approuve les tâches terminées ; l’encadreur juge les livrables.

| Réf. | Membre | Domaine dans l’exécution |
| --- | --- | --- |
| R1 | Skin-Paolatchi Dorfilus | Coordination ; propagation, simulations, sites et énergie |
| R2 | Joas Guerrier | Terrain, données et institutions : enquêtes, CONATEL, TNH |
| R3 | Valcin Vaillant | Architecture réseau et ATSC : multiplex, SFN/MFN, liaisons STL |
| R4 | Widmaken Louis | Économie, réglementation et transition : CAPEX/OPEX, simulcast, feuille de route |
| Encadreur | Joses Jean Baptiste | Supervision ; approbation des livrables aux rencontres S5, S9, S13 et S18 |

Qui fait quoi dans le suivi, d’après les décisions validées :

| Activité de suivi | Responsable du projet | Membre affecté | Encadreur | Groupe |
| --- | --- | --- | --- | --- |
| Créer, modifier, supprimer une tâche | Décide | Consulté | — | — |
| Faire avancer une tâche (À faire → En cours → En révision) | — | Exécute | — | — |
| Approuver ou refuser la clôture d’une tâche | Décide | Informé | — | — |
| Bloquer ou débloquer une tâche, avec motif | Peut le faire | Peut le faire | — | — |
| Modifier les semaines et les activités | Décide | — | — | Informé |
| Soumettre un livrable | — | Exécute (un ou plusieurs membres) | — | — |
| Approuver un livrable, demander des corrections, rejeter | — | Informé | Décide | — |
| Valider un choix majeur : architecture, simulations, scénario de migration, rapport final | — | — | Consulté | Décide ensemble |

Un refus de clôture renvoie la tâche « En cours » avec un commentaire obligatoire ; une demande de correction renvoie le livrable « en cours » jusqu’à une nouvelle soumission, et l’historique des revues est conservé.

## Rythme de suivi

Le suivi repose sur trois rythmes : la semaine, la rencontre avec l’encadreur et le chapitre. Le plan de travail impose au moins une réunion interne par semaine, la relecture croisée de chaque chapitre et la validation collective des choix majeurs ; le reste est proposé.

```mermaid
flowchart LR
    S1["<b>S1</b><br/>Lancement et cadrage"]
    J1["<b>S5 · point n°1</b><br/>État des lieux"]
    J2["<b>S9 · point n°2</b><br/>Architecture SFN/MFN"]
    J3["<b>S13 · point n°3</b><br/>Couverture et multiplex"]
    J4["<b>S18 · point n°4</b><br/>Rapport complet, version 1"]
    M["<b>S19–S24</b><br/>Corrections, version finale,<br/>soutenance et dépôt"]
    S1 -- "E1, E2 en cours" --> J1
    J1 -- "E1, E2, E3" --> J2
    J2 -- "E4, E5" --> J3
    J3 -- "E4, E6, E7, E8, E9" --> J4
    J4 -- "marge" --> M
```

*Les quatre rencontres découpent l’étude ; les flèches portent les exigences travaillées entre deux rencontres.*

### Réunion interne hebdomadaire

Ordre du jour proposé, en 45 minutes au plus :

1. Tâches de la semaine : chacun met à jour l’état de ses tâches dans l’application avant la réunion.
2. Livrable principal de la semaine, d’après le plan : prêt, en retard ou bloqué.
3. Blocages : motif, qui débloque, avant quelle semaine.
4. Risques : un risque a-t-il changé de niveau ?
5. Décisions et changements à noter au compte rendu.

Le jour de la réunion et la rédaction du compte rendu (tournante ou confiée à un membre) restent à fixer en réunion de lancement.

### Rencontres avec l’encadreur

| Rencontre | Semaine | Objet (plan de travail) | À soumettre avant la rencontre |
| --- | --- | --- | --- |
| n°1 | S5 | État des lieux, données collectées et classification des stations | Base de données des stations (E1) |
| n°2 | S9 | Architecture réseau, choix SFN/MFN et paramètres de simulation | Chapitre ATSC (E2) ; matrice SFN/MFN et justification (E3) |
| n°3 | S13 | Couverture radioélectrique, plan de multiplex et chaîne de diffusion | Cartes de couverture et plan de multiplex (E5) ; liste d’équipements (E4) |
| n°4 | S18 | Rapport complet, version 1, et préparation de la soutenance | Rapport complet : E4, E6, E7, E8, E9 et chapitres corrigés |

Proposition : soumettre les livrables dans l’application au moins trois jours avant chaque rencontre, pour que l’encadreur les lise avant ; la rencontre sert alors aux décisions, et ses conclusions sont saisies comme revues des livrables.

### Relecture croisée

Chaque chapitre est relu par au moins un autre membre avant d’être soumis. Proposition de binômes, fondée sur les domaines voisins : R1 relit R3 (radio et réseau), R3 relit R1, R2 relit R4 (terrain et économie), R4 relit R2.

## Indicateurs et tableau de bord

Un seul indicateur mesure l’avancement : les exigences satisfaites, sur 9. Les autres signalent un problème à traiter ; ils ne disent pas combien du projet est fait, et l’avancement ne doit jamais être déduit des tâches.

| Indicateur | Calcul | Seuil d’alerte proposé | Regardé par |
| --- | --- | --- | --- |
| Avancement | Exigences satisfaites / 9, en pourcentage avec le compte (par exemple 3/9) | Exigence prévue avant une rencontre et non satisfaite après elle | Tous |
| Tâches par état | Nombre de tâches À faire, En cours, En révision, Terminée, Bloquée | — | Responsable |
| Tâches en retard | Tâches non terminées dont la semaine est passée | Une tâche en retard de plus d’une semaine | Responsable, membres affectés |
| Tâches bloquées | Nombre et ancienneté du blocage | Un blocage ouvert depuis plus d’une semaine | Responsable |
| Clôtures à approuver | Tâches En révision | Plus de trois jours sans décision | Responsable |
| Livrables à examiner | Soumissions sans décision de l’encadreur | Soumission non examinée à la rencontre suivante | Encadreur, responsable |
| Corrections ouvertes | Livrables revenus en cours après une demande de correction | Correction non soumise à nouveau dans les deux semaines | Membres responsables du livrable |
| Marge restante | Semaines S19–S24 encore disponibles après les retards absorbés | Moins de quatre semaines de marge | Groupe |
| Prochain jalon | Rencontre suivante et livrables attendus | Livrable non soumis trois jours avant | Tous |

Les tâches en retard et la marge restante ne peuvent être calculées qu’une fois S1 datée. Tous les seuils sont des propositions à valider en réunion de lancement.

## Calendrier et marge

Le calendrier de référence est le plan de travail : S1 à S18 pour le travail, S19 à S24 pour les corrections, la version finale, la soutenance et le dépôt. Un retard se traite d’abord dans la semaine, puis sur la marge.

| Situation | Règle | Origine |
| --- | --- | --- |
| Démarrage retardé | Seules les semaines de marge S19–S24 se réduisent | Décisions validées |
| Tâche en retard d’une semaine | Signalée en réunion ; le membre affecté propose une nouvelle semaine | Proposition |
| Livrable principal en retard de plus d’une semaine | Le responsable décide d’un report et l’inscrit dans l’application ; la semaine prise sur la marge est notée | Proposition |
| Livrable attendu à une rencontre et non prêt | Soumettre la version disponible, signaler les manques, fixer une nouvelle date de revue | Proposition |
| Marge inférieure à quatre semaines | Revoir le périmètre avec l’encadreur : étude d’une station représentative par groupe, comme le prévoit le plan contre un périmètre trop large | Proposition, plan de travail |

## Risques de l’étude

Les risques de la phase 2 (RQ1 à RQ10) concernent la migration nationale. Ceux-ci concernent l’exécution de l’étude ; les quatre premiers viennent du plan de travail, les autres sont proposés. Le registre est revu brièvement à chaque réunion hebdomadaire et en entier avant chaque rencontre avec l’encadreur.

| Réf. | Risque | Signal à surveiller | Réponse | Suivi par |
| --- | --- | --- | --- | --- |
| RE1 | Données techniques des stations difficiles à obtenir | Base de données incomplète en S4 | Lettres dès S1, relances, sources publiques, hypothèses documentées | R2 |
| RE2 | Réponses tardives du CONATEL ou de TNH | Aucun rendez-vous obtenu en S2 | Contacts anticipés ; avancer en parallèle sur les parties indépendantes | R2 |
| RE3 | Périmètre trop large | Inventaire non terminé en S5 | Classer les stations en groupes et étudier une station représentative par groupe | R1 |
| RE4 | Démarrage retardé | Date de S1 non communiquée | Démarrer sans attendre ; réduire seulement la marge S19–S24 | Groupe |
| RE5 | Visites de terrain empêchées par la situation sécuritaire | Visite reportée deux fois | Entretiens à distance, sources secondaires, hypothèses documentées | R2 |
| RE6 | Outils de simulation mal maîtrisés ou indisponibles | Modèle non configuré en S10 | Prise en main dès S1–S2 ; autre outil parmi QGIS, Radio Mobile, CloudRF | R1 |
| RE7 | Version ATSC (1.0 ou 3.0) non confirmée | Aucune source officielle en S6 | Étudier les deux variantes, comme le prévoit la phase 2 | R3 |
| RE8 | Indisponibilité d’un membre (examens, santé) | Tâches d’un même membre en retard deux semaines de suite | Réaffectation par le responsable, l’application permet plusieurs affectations | Responsable |
| RE9 | Désaccord sur un choix majeur | Décision reportée à deux réunions | Arbitrage collectif, puis avis de l’encadreur à la rencontre suivante | Groupe |

## Changements

Est un changement tout ce qui modifie un livrable, une exigence, une semaine ou un choix déjà validé. Les petits ajustements de tâches dans une même semaine n’en sont pas.

| Type de changement | Qui décide | Trace |
| --- | --- | --- |
| Déplacer une tâche ou une activité d’une semaine à une autre | Responsable du projet | Application (historique de la tâche) |
| Reporter un livrable principal ou une rencontre | Responsable, après réunion interne | Compte rendu et application |
| Revenir sur un choix majeur validé (architecture, simulations, scénario) | Groupe ensemble, puis encadreur informé | Compte rendu |
| Modifier le contenu attendu d’une exigence E1 à E9 | Encadreur, sur demande du groupe | Revue du livrable concerné |

Chaque demande précise ce qui change, pourquoi, et son effet sur les semaines, les livrables et les exigences. Les exigences de l’énoncé ne changent qu’avec l’accord de l’encadreur.

## Qualité des livrables

Un livrable n’est soumis que s’il passe la liste de contrôle suivante, issue des règles du plan de travail.

- [ ] Il répond à l’exigence indiquée (E1 à E9) et le dit explicitement.
- [ ] Chaque source est citée ; chaque hypothèse est documentée et justifiée.
- [ ] Il a été relu par au moins un autre membre.
- [ ] Les choix majeurs qu’il contient ont été validés par le groupe.
- [ ] Il suit le plan du rapport arrêté en S2.

Cycle d’un livrable dans l’application : soumission (titre, commentaire, lien externe facultatif), puis décision de l’encadreur : approuvé, corrections demandées ou rejeté. Une exigence devient satisfaite quand tous ses livrables liés sont approuvés. Deux questions restent ouvertes : un livrable rejeté peut-il être soumis à nouveau, et une exigence déjà satisfaite le reste-t-elle pendant une nouvelle soumission ?

## Communication

| Avec qui | Quoi | Comment | Quand | Par qui |
| --- | --- | --- | --- | --- |
| Groupe | État des tâches, blocages, décisions | Application ; réunion interne ; compte rendu | Chaque semaine | Tous, compte rendu à attribuer |
| Encadreur | Livrables et questions | Soumissions dans l’application ; rencontre | S5, S9, S13, S18, et à chaque soumission | Membres responsables des livrables |
| CONATEL | Données, plan de fréquences, validation informelle | Lettres, rendez-vous, compte rendu | S1, S3, S16, S17 | R2 |
| TNH | Visite technique, retour d’expérience | Lettres, visite, fiche d’étude | S1, S7, S14, S17 | R2, avec R1, R3 et R4 pour la visite |
| Stations de télévision | Données techniques de l’inventaire | Fiches d’enquête, visites | S3–S6, S14 | R2 et R3 |
| Fournisseurs | Prix indicatifs d’équipements | Demandes de devis | S13, S15 | R2 |

## Outils de suivi à construire

L’application affiche déjà le plan, les exigences, les livrables attendus et les rencontres prévues, mais en lecture seule. Trois tranches la transforment en outil de suivi, dans l’ordre du backlog.

| Tranche | Contenu | Indicateurs rendus possibles |
| --- | --- | --- |
| 1. Tâches suivies | Tâches persistées, affectations, états, blocage avec motif, approbation et refus de clôture, historique | Tâches par état, en retard, bloquées, clôtures à approuver |
| 2. Livrables et revues | Soumissions, décisions de l’encadreur, historique des revues, satisfaction des exigences | Avancement sur 9, livrables à examiner, corrections ouvertes |
| 3. Tableau de bord | Vues par rôle, commentaires sur tâches, livrables et jalons, prochains jalons | Prochain jalon, marge restante, synthèse pour la réunion |

## Fin de la phase 4

La phase d’exécution se termine quand les neuf exigences sont satisfaites et que le rapport complet, version 1, a été examiné à la rencontre n°4 (S18). La suite, corrections, version finale, soutenance et dépôt (S19–S24), relève de la phase 5, recette et mise en exploitation.

## À décider en réunion de lancement

- [ ] Date de début de S1 — groupe
- [ ] Jour de la réunion hebdomadaire et rédaction du compte rendu — groupe
- [ ] Seuils d’alerte du tableau de bord — groupe
- [ ] Binômes de relecture croisée — groupe
- [ ] Délai de soumission avant une rencontre (trois jours proposés) — groupe, avec l’encadreur
- [ ] Sort d’un livrable rejeté et d’une exigence déjà satisfaite pendant une nouvelle soumission — encadreur

### Sources

Documents du projet : [énoncé du projet de sortie](10-enonce-du-projet.md), plan de travail du PFE ([calendrier et responsabilités](05-calendrier-projet.md)), [décisions validées](02-decisions-et-questions.md), [phase préalable et démarrage](11-phase-1-prealable-et-demarrage.md) et [définition](12-phase-2-definition.md). Les seuils, ordres du jour, binômes et risques RE5 à RE9 sont des propositions de l’équipe d’étude, pas des données officielles.
