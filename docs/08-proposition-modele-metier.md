# Proposition de modèle métier

> Modèle validé par le groupe comme base du schéma de données. Sa traduction en tables est proposée dans [09-proposition-schema-donnees.md](09-proposition-schema-donnees.md), à valider avant toute migration.

## Principes

- Le MVP porte sur un projet unique ; les entités métier sont rattachées à ce projet, sans mécanisme multi-organisation.
- Les rôles s’appliquent à la participation d’une personne au projet : responsable, membre ou encadreur. L’authentification et le stockage des comptes sont hors de ce modèle.
- Les semaines sont des numéros relatifs S1–S24. Aucune date de calendrier n’est requise tant que la date de démarrage n’est pas connue.
- Le plan initial et les événements réellement enregistrés doivent rester distinguables : une responsabilité planifiée n’est pas automatiquement une tâche créée ou terminée.
- Les décisions importantes (transitions, approbations, corrections) doivent conserver leur auteur et leur date dans un historique.

## Entités proposées

| Entité | Rôle dans le modèle | Relations principales |
| --- | --- | --- |
| Projet | Contexte commun : titre, objectif, périmètre et paramètres du calendrier. | Contient participations, exigences, semaines et jalons. |
| Participation au projet | Relie une personne au projet et porte son rôle. | Une personne peut avoir une participation ; le MVP ne comporte qu’un projet. |
| Exigence | Référence E1–E9 et contenu du plan source. | Peut être reliée à plusieurs livrables et tâches. |
| Semaine | Position relative S1–S24, avec indication travail principal ou marge. | Contient des activités et peut porter un jalon. |
| Activité | Regroupement facultatif d’éléments d’une semaine. | Appartient à une semaine ; peut être référencée par des tâches. |
| Tâche | Travail opérationnel avec état, priorité et semaine obligatoire. | Peut avoir plusieurs membres affectés, dépendances et commentaires. Peut contribuer à plusieurs exigences. |
| Affectation de tâche | Association entre une tâche et un membre. | Une tâche peut avoir plusieurs affectations ; seuls les membres du projet sont affectables. |
| Dépendance de tâche | Indique qu’une tâche doit attendre une autre tâche. | Relie deux tâches ; le démarrage doit respecter les dépendances approuvées. |
| Livrable | Résultat attendu, éventuellement lié à plusieurs exigences. | Peut avoir plusieurs membres responsables via des affectations de livrable, plusieurs soumissions et commentaires. |
| Affectation de livrable | Association entre un livrable et un membre responsable. | Un livrable peut être confié à plusieurs membres ; seuls les membres du projet sont affectables. |
| Soumission | Version proposée d’un livrable : titre, commentaire et lien facultatif. | Appartient à un livrable et conserve son auteur et sa date. |
| Revue | Décision ou retour sur une soumission par l’encadreur. | Appartient à une soumission ; les demandes de correction n’effacent pas l’historique. |
| Jalon | Point de validation planifié pour une semaine donnée. | Appartient au projet et peut recevoir des commentaires. |
| Commentaire | Message lié à une tâche, un livrable ou un jalon. | Conserve auteur, date et objet commenté. |
| Événement d’activité | Trace les actions métier à conserver : affectation, transition ou décision. | Conserve acteur, date, type d’action et objet concerné. |

## Relations à considérer

```text
Projet ──< Participations >── Personnes
  ├──< Exigences >──< Tâches >──< Affectations >── Membres
  │                      ├──< Dépendances >── Tâches
  │                      └──< Commentaires
  ├──< Semaines ──< Activités
  │       └── 0..1 Jalon ──< Commentaires
  └──< Livrables >──< Exigences
          ├──< Affectations >── Membres
          └──< Soumissions ──< Revues
                  └──< Commentaires
```

La relation entre tâches et exigences sert à la traçabilité. Une exigence est satisfaite lorsque les livrables qui lui sont liés (au moins un) sont tous approuvés par l’encadreur ; les tâches n’interviennent pas dans ce calcul.

## Questions avant le schéma de données

1. Confirmer les entités et relations proposées, en particulier les liens tâche–exigence et livrable–exigence.
2. Un jalon a-t-il exactement une semaine, et les commentaires de jalon sont-ils nécessaires dès le MVP ?
3. Quelles données de compte sont réellement disponibles ? Le responsable créera les comptes ; ne pas déduire les courriels ou le mécanisme d’accès.
4. Valider les états et transitions des tâches, les règles de correction des livrables et la règle de satisfaction des exigences.

## Hors de ce brouillon

- Tables, colonnes SQL, identifiants, index, contraintes de suppression et migrations.
- Fournisseur d’authentification, adresses électroniques et mécanisme de remise des mots de passe.
- Règle automatique ou manuelle de satisfaction d’une exigence.
- Calcul d’avancement réel avant validation de la règle de satisfaction des exigences.

Ces éléments seront définis après validation métier et choix de l’architecture de persistance.
