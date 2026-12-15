# Backlog MVP priorisé

## P0 — Cadrage et socle

- Confirmer les questions ouvertes de [02-decisions-et-questions.md](02-decisions-et-questions.md).
- Initialiser l’application Next.js/TypeScript et les conventions de modules après validation de la structure technique détaillée.
- Définir l’authentification, les comptes initiaux et les rôles serveur.
- Préparer PostgreSQL, ORM, migrations, validation des entrées et gestion cohérente des erreurs.
- Contrôler côté serveur que les membres ne modifient que leurs tâches affectées et que seul le responsable gère tâches et planification.

## P1 — Référentiel projet et calendrier

- Afficher les objectifs, membres, responsabilités et échéances relatives du projet.
- Consulter l’objectif, le périmètre, la méthode, les partenaires et les risques de l’étude ; première fiche projet informative en place.
- Présenter les membres, leurs responsabilités initiales et les règles de collaboration ; la première page Équipe est en place, sans comptes ni courriels inventés.
- Initialiser les exigences E1–E9 avec les semaines et livrables du plan source.
- Afficher la page des exigences avec leurs semaines principales, contributions connexes et livrables ; la première présentation statique est en place.
- Initialiser les semaines S1–S18 et les tâches détaillées par membre fidèlement au plan.
- Afficher le calendrier détaillé dans la page Planification ; cette présentation statique est amorcée, le lien avec des données persistées reste à faire.
- Consulter les responsabilités planifiées par membre et semaine, avec recherche ; première vue filtrable en place, sans statuts réels.
- Représenter S19–S24 comme marge et finalisation ajustable.
- Créer les quatre jalons d’encadrement en S5, S9, S13 et S18.
- Ne pas inventer les phases ni attribuer des dates calendaires avant validation.

## P2 — Tâches et planification

- Créer et modifier tâches avec semaine obligatoire, activité facultative, priorité, échéance, durée estimée et dépendances.
- Autoriser plusieurs affectations, limitées aux membres du projet.
- Appliquer les statuts validés et l’approbation du responsable pour terminer une tâche ; fait en tranche 3a avec création depuis le plan, affectations multiples, blocage avec motif et historique. Tranche 3b faite : dépendances (démarrage bloqué tant qu’une tâche requise n’est pas terminée, cycles refusés), activités hebdomadaires gérées par le responsable, liens de traçabilité vers les exigences (sans effet sur la satisfaction).
- Empêcher côté serveur le démarrage d’une tâche dont les dépendances ne sont pas satisfaites.
- Tracer la création, l’affectation, les changements de statut et les décisions de validation.

## P3 — Livrables et supervision

- Gérer les livrables attendus et les associer à une ou plusieurs exigences.
- Permettre l’affectation de plusieurs membres responsables à un même livrable.
- Consulter et filtrer les livrables attendus du plan ; première vue statique en place, sans responsable, fichier ou état de soumission présumé.
- Consulter les quatre points de validation prévus ; la première vue de calendrier des revues est en place, sans date ni décision de revue inventée.
- Soumettre une version avec titre, commentaire, lien externe facultatif et fichiers joints facultatifs.
- Permettre à l’encadreur de commenter, demander des corrections, approuver ou rejeter.
- Permettre une nouvelle soumission après correction.
- Conserver toutes les soumissions, revues, auteurs et dates.
- **Fait** : registre des livrables suivis, création (dont depuis un livrable hebdomadaire du plan), modification, affectation, liens aux exigences, soumission de versions, revue de l’encadreur (approbation définitive, corrections, rejet), réouverture d’un rejet par le responsable, file « À examiner » et historique sur `/revues`, satisfaction calculée et avancement réel sur `/exigences`. Les commentaires restent en P4.

## P4 — Collaboration et vues de suivi

- Ajouter des commentaires sur tâches, livrables et jalons.
- Afficher les tâches par statut, les retards, échéances prochaines, soumissions à examiner et prochains jalons.
- Fournir des vues adaptées au responsable, aux membres et à l’encadreur.
- Afficher un indicateur en pourcentage fondé sur les exigences satisfaites (sur 9) après validation de la règle de satisfaction ; afficher aussi le compte pour garder le calcul lisible.
- **Fait** : tableau de bord relié aux données (avancement réel, compteurs, éléments à traiter par rôle, triés par semaine). Retards et échéances relatives à la semaine courante attendent la date de démarrage.
- **Fait** : phases 5 (recette du PFE et protocole de recette du réseau proposé) et 6 (cadre d’évaluation à remplir) dans l’espace Gestion de projet, avec export Word.
- **Fait** : récupération d’accès en cas d’oubli (réinitialisation par le responsable sur `/equipe`, commande `npm run auth:reset` pour le responsable).
- **Fait** : commentaires sur tâches, livrables et rencontres (une page par rencontre), sans modification ni suppression, journalisés, avec compteurs.
- **Fait (tranche 1 du dépôt de fichiers)** : fichiers joints aux versions de livrables (5 au plus, 20 Mo chacun, plafond de 800 Mo), stockés en privé dans Vercel Blob, téléchargeables par les participants. 
- **Fait (tranche 2)** : espace Documents (`/documents`) : dépôt par tout participant, catégories, exigences facultatives, filtres, espace utilisé, fiche avec téléchargement, commentaires et historique, modification et suppression par l’auteur ou le responsable.
- Relier l’illustration de progression aux exigences et aux événements réels après définition de la règle qui détermine qu’une exigence est satisfaite.

## Hors MVP

Prévisualisation intégrée de fichiers, antivirus, dossiers et versions de documents, notifications différées, multi-organisation, facturation, place de marché, tableaux de bord analytiques avancés.
