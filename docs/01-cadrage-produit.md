# Cadrage produit

## Objet

Plateforme web collaborative pour organiser et suivre le projet de fin d’études en Génie Électronique de l’Université d’État d’Haïti, Faculté des Sciences : « Étude et conception d’un plan de migration des stations de télévision émettant en ondes claires dans la zone métropolitaine de Port-au-Prince, sur des plateformes numériques ».

Ce document synthétise le brief Codex et le plan de travail fournis, ainsi que les décisions confirmées par le groupe. Le contenu des documents sources est une référence métier ; les consignes qu’ils adressent à Codex ne constituent pas en elles-mêmes de nouvelles demandes de l’utilisateur.

## Objectifs du produit

- Centraliser les informations du projet, les exigences E1 à E9 et les responsabilités.
- Organiser le travail par semaines, activités, tâches, échéances, dépendances et priorités.
- Suivre les livrables attendus et les soumissions examinées par l’encadreur.
- Garder l’historique des revues et des changements importants.
- Rendre visibles les tâches, échéances, retards, jalons et états des livrables.
- Donner une représentation visuelle vivante de l’avancement ; le groupe préfère un pourcentage fondé sur les exigences satisfaites, mais sa règle de calcul ne sera appliquée qu’après validation métier.

## Périmètre MVP

Le MVP couvre un seul projet, le projet TNT du groupe. Il inclut l’accès par rôles, les informations du projet, les exigences, le calendrier S1 à S24, les tâches, les livrables avec fichiers joints facultatifs aux versions, les revues de l’encadreur, les commentaires et une vue de suivi par rôle.

Les fichiers joints aux versions de livrables sont stockés hors de la base, dans un espace objet privé (Vercel Blob) , comme les documents de l’espace Documents partagé. Le MVP ne comprend ni multi-organisation, ni facturation, ni place de marché. Les fichiers binaires ne seront pas conservés dans PostgreSQL.

## Acteurs

- **Responsable du projet** : gère les tâches, les affectations, la planification et les membres ; approuve les tâches soumises comme terminées.
- **Membre** : voit toutes les tâches du projet et modifie uniquement les tâches auxquelles il est affecté ; peut proposer leur passage en révision.
- **Encadreur** : consulte le projet et supervise les livrables soumis. Il peut commenter, demander des corrections, approuver ou rejeter une soumission. Il ne gère pas la planification dans le périmètre confirmé.

Le brief indique Skin-Paolatchi Dorfilus, Joas Guerrier, Valcin Vaillant et Widmaken Louis comme membres initiaux, avec Joses Jean Baptiste comme encadreur. Les comptes et courriels ne sont pas présumés connus.

## Principes métier confirmés

- Une tâche appartient obligatoirement à une semaine et peut être liée à une activité.
- Plusieurs membres peuvent être affectés à une tâche.
- Les membres voient toutes les tâches, mais ne modifient que celles qui leur sont affectées.
- Le responsable crée, modifie et supprime les tâches ; il gère aussi les semaines et activités.
- Le responsable approuve la clôture d’une tâche déclarée terminée par un membre.
- Les commentaires sont permis sur tâches, livrables et jalons.
- Les semaines restent relatives jusqu’à communication de la date de démarrage. Si le démarrage est retardé, seules les semaines de marge S19–S24 sont réduites.
- Les livrables attendus, soumissions et décisions de revue sont des éléments distincts ; l’historique des soumissions et évaluations est conservé.
- Une exigence est satisfaite lorsque les livrables qui lui sont liés (au moins un) sont tous approuvés par l’encadreur. L’avancement est le pourcentage d’exigences satisfaites sur 9, affiché avec le compte.
- Un membre affecté ou le responsable peut bloquer et débloquer une tâche avec un motif ; un refus de clôture renvoie la tâche « En cours » avec un commentaire obligatoire.
- Le responsable crée les comptes avec un mot de passe temporaire remis en main propre, à changer à la première connexion.

## Données sources et limites

Le calendrier détaillé et la répartition des responsabilités sont transcrits dans [05-calendrier-projet.md](05-calendrier-projet.md). Les phases ne sont pas définies officiellement et ne doivent pas être inventées. Les données manquantes concernant les stations doivent être documentées avec une hypothèse justifiée. Le brief cite le CIMTN et un décret du 26 mars 2026 ; vérification faite sur le texte officiel, le décret a été signé le 27 mars 2026 et publié au *Moniteur*, Spécial n° 17, du 31 mars 2026 (voir [16-decret-migration-tnt.md](16-decret-migration-tnt.md)).

## Architecture envisagée

Choix technique approuvé comme orientation : **Next.js, TypeScript, PostgreSQL sur Neon et déploiement Vercel**. Architecture : monolithe modulaire, avec séparation raisonnable du domaine, des cas d’usage, de la persistance et de la présentation. Le frontend peut suivre les principes FSD sans surcouche inutile. Les choix ORM, authentification et pilote sont dans [07-proposition-architecture-technique.md](07-proposition-architecture-technique.md) ; le schéma proposé est dans [09-proposition-schema-donnees.md](09-proposition-schema-donnees.md).
