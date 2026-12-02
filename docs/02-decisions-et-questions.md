# Décisions validées et questions ouvertes

## Décisions confirmées

| Sujet | Décision |
| --- | --- |
| Affectation des tâches | Plusieurs membres peuvent être affectés à une tâche. |
| Gestion des tâches | Le responsable du projet crée, modifie et supprime les tâches. |
| Validation de fin | Le responsable approuve une tâche soumise comme terminée. |
| Statuts des tâches | Proposition retenue : À faire → En cours → En révision → Terminée ; statut Bloquée prévu. |
| Planification | Le responsable modifie semaines et activités. |
| Soumission de livrable sans fichier | Titre, commentaire et lien externe facultatif. |
| Corrections de livrable | Après demande de correction, retour en cours jusqu’à une nouvelle soumission. |
| Commentaires | Autorisés sur tâches, livrables et jalons. |
| Responsables des livrables | Un livrable peut être confié à plusieurs membres. |
| Création des comptes | Le responsable du projet crée les comptes. Le mode de remise initiale des accès reste à définir. |
| Avancement | Préférence pour un indicateur en pourcentage, calculé à partir des exigences satisfaites sur 9 ; la règle de satisfaction reste à définir avant tout calcul réel. |
| Encadreur | Rôle de supervision des livrables, sans gestion de la planification. |
| Dates relatives | Pas de dates calendaires avant que le groupe communique le démarrage. |
| Retard au démarrage | Seules les semaines de marge S19–S24 sont réduites. |
| Rôles de gestion | Un seul rôle de responsable du projet ; pas de séparation responsable/administrateur. |
| Orientation technique | Next.js, TypeScript, PostgreSQL/Neon et Vercel approuvés comme orientation. |

## Questions à confirmer

1. **Comptes et accès :** le responsable crée les comptes. Comment remet-il les accès initiaux et organise-t-il la récupération ?
2. **Avancement global :** le groupe préfère un pourcentage. Proposition : exigences satisfaites / 9, exprimé en pourcentage et accompagné du compte (par exemple 3/9). La règle permettant de marquer une exigence satisfaite doit d’abord être validée ; aucune valeur réelle ne sera calculée jusque-là.
3. **Phases :** le regroupement des semaines en phases n’est pas encore défini. Aucune phase officielle ne sera préremplie avant validation.
4. **Statuts des tâches :** préciser si le responsable peut refuser la clôture et renvoyer la tâche en cours, et qui peut passer une tâche à Bloquée puis la débloquer.
5. **État des exigences :** définir quand une exigence devient « satisfaite » : selon les tâches liées, selon l’approbation d’un livrable, ou après validation collective ? Le visuel de progression ne doit pas calculer cet état à partir d’une supposition.
6. **Authentification :** valider la disponibilité d’un courriel unique par personne avant de retenir Better Auth ; aucun courriel fictif ne sera créé. La recommandation ORM Drizzle est retenue dans la proposition du fichier 07.
7. **Référence juridique :** confirmer la référence officielle et le statut du décret du 26 mars 2026 cité dans le plan avant de l’utiliser comme donnée validée.
8. **Semaines associées aux exigences :** le tableau de couverture donne les semaines principales, tandis que le calendrier hebdomadaire rattache aussi E3–E7 à l’étude TNH en S7 et E8 à la collecte en S3. La page conserve les semaines principales séparément des contributions connexes pour ne pas masquer cette différence de présentation.
9. **Courriels pour les comptes :** chaque membre et l’encadreur peuvent-ils fournir une adresse unique ? Le plugin username de Better Auth étend le flux courriel/mot de passe et le courriel reste requis ; ne pas créer d’adresses fictives.
10. **Modèle de progression :** confirmer que le pourcentage doit mesurer la part des exigences satisfaites (chacune comptée de façon égale), plutôt que la durée ou l’effort des tâches.

## Hypothèses à éviter

- Ne pas supposer que les utilisateurs ont déjà des comptes ou adresses électroniques.
- Ne pas transformer la liste de phases candidate en structure officielle.
- Ne pas calculer ni afficher un taux réel tant que la règle de satisfaction des exigences n’est pas confirmée.
- Ne pas inventer les dates calendaires de S1 à S24.
- Ne pas stocker de pièces jointes dans le MVP.
