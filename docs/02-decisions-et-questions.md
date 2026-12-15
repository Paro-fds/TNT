# Décisions validées et questions ouvertes

## Décisions confirmées

| Sujet | Décision |
| --- | --- |
| Affectation des tâches | Plusieurs membres peuvent être affectés à une tâche. |
| Gestion des tâches | Le responsable du projet crée, modifie et supprime les tâches. |
| Validation de fin | Le responsable approuve une tâche soumise comme terminée. |
| Statuts des tâches | À faire → En cours → En révision → Terminée ; statut Bloquée prévu. |
| Refus de clôture | Le responsable peut refuser une tâche en révision : elle revient « En cours » avec un commentaire obligatoire. |
| Statut Bloquée | Tout membre affecté à la tâche, ou le responsable, peut la bloquer ou la débloquer, avec un motif. |
| Planification | Le responsable modifie semaines et activités. |
| Soumission de livrable | Titre, commentaire, lien externe facultatif et fichiers joints facultatifs. |
| Dépôt de fichiers | Tranche 1 : à la soumission d’une version, de 0 à 5 fichiers joints facultatifs (PDF, Word, Excel, PowerPoint, PNG, JPG, CSV, texte), 20 Mo chacun au plus, en plus du lien externe facultatif. Les fichiers font partie de la version : jamais modifiés ni supprimés. Joignent ceux qui peuvent soumettre ; tous les participants les téléchargent. Stockage privé Vercel Blob (offre gratuite) avec un plafond applicatif de 800 Mo ; les gros fichiers restent en lien externe. Un espace « Documents » partagé est prévu plus tard (tranche 2). |
| Espace Documents | Tranche 2, espace Documents (`/documents`) : tout participant (responsable, membres, encadreur) dépose un document (un fichier, mêmes types et limites, plafond commun de 800 Mo) avec titre, description facultative, une catégorie obligatoire (Sources et références, Données d’étude, Comptes rendus, Travail en cours, Autre) et des exigences E1–E9 facultatives (repérage seulement, sans effet sur la satisfaction). Tous les participants voient tous les documents. L’auteur ou le responsable corrige les informations ou supprime le document ; le fichier ne se remplace pas (nouvelle version = nouveau document). La suppression efface le fichier du stockage et les commentaires du document, et reste inscrite au journal. Les documents se commentent comme les tâches et les livrables. |
| Corrections de livrable | Après demande de correction, retour en cours jusqu’à une nouvelle soumission. |
| Commentaires | Autorisés sur tâches, livrables, jalons (rencontres) et documents. Tout participant (responsable, membres, encadreur) commente toute cible ; un commentaire publié n’est jamais modifié ni supprimé, sauf quand son document est supprimé. Chaque rencontre a sa page (`/revues/rencontres/N`). |
| Responsables des livrables | Un livrable peut être confié à plusieurs membres. |
| Comptes et accès | Chaque membre et l’encadreur disposent d’un courriel unique. Le responsable crée chaque compte avec un mot de passe temporaire, remis en main propre, que la personne doit changer à sa première connexion. Aucun envoi de courriel n’est requis. |
| Authentification | Better Auth (courriel et mot de passe), la condition des courriels uniques étant remplie. |
| Satisfaction d’une exigence | Une exigence est satisfaite lorsque les livrables qui lui sont liés (au moins un) ont tous été approuvés par l’encadreur. |
| Avancement | Pourcentage des exigences satisfaites sur 9, chacune comptée de façon égale, affiché avec le compte (par exemple 3/9). |
| Modèle métier | Le brouillon [08-proposition-modele-metier.md](08-proposition-modele-metier.md) est validé comme base du schéma de données. |
| Encadreur | Rôle de supervision des livrables, sans gestion de la planification. |
| Dates relatives | Pas de dates calendaires avant que le groupe communique le démarrage. |
| Retard au démarrage | Seules les semaines de marge S19–S24 sont réduites. |
| Rôles de gestion | Un seul rôle de responsable du projet ; pas de séparation responsable/administrateur. |
| Orientation technique | Next.js, TypeScript, PostgreSQL/Neon et Vercel approuvés comme orientation. |
| Origine des tâches réelles | Le responsable crée une tâche à la main ou à partir d’une responsabilité du plan (semaine, description et membre R1–R4 préremplis, lien conservé vers le plan). Les responsabilités du plan restent distinctes des tâches. |
| Droits d’un membre affecté | Il ne modifie que l’état de sa tâche : la faire avancer, la reprendre tant qu’elle n’est pas jugée, la bloquer ou la débloquer. Titre, description, semaine, priorité, durée et affectations restent au responsable. |
| Rejet d’un livrable | Le livrable rejeté reste rejeté ; seul le responsable du projet peut le rouvrir (retour « En cours »), avec un motif, pour une nouvelle soumission. L’historique est conservé. |
| Livrable approuvé | L’approbation est définitive : aucune nouvelle version ne peut être soumise ; l’exigence satisfaite le reste. |
| Soumission d’un livrable | Les membres responsables du livrable et le responsable du projet soumettent ; seul l’encadreur rend une décision (commentaire obligatoire). |
| Gestion des livrables | Le responsable crée, modifie, confie et relie les livrables aux exigences ; un livrable déjà soumis n’est plus supprimable. |
| Affichage de l’avancement réel | Sur la page Exigences et sur le tableau de bord (signal de progression et carte chiffrée). |
| États du signal de progression | Satisfaite selon la règle validée ; en cours dès qu’un livrable lié a reçu au moins une version ; sinon à démarrer. Jamais déduits des tâches. |
| Animation du signal | Une impulsion unique sur les exigences qui ont progressé depuis la dernière visite (mémorisée par le navigateur) ; jamais en boucle. |
| Semaine courante et retards | Non calculés tant que la date de démarrage n’est pas connue ; les éléments sont triés par semaine. |
| Récupération d’accès | En cas d’oubli, le responsable réinitialise le mot de passe d’un membre ou de l’encadreur depuis `/equipe` : un nouveau mot de passe temporaire s’affiche une seule fois, à remettre en main propre et à changer à la prochaine connexion. Toutes les sessions ouvertes du compte sont fermées. Le responsable ne se réinitialise pas dans l’application : une personne ayant accès à la base lance `npm run auth:reset -- --email …` (secours valable pour tout compte). Aucun courriel n’est envoyé. |
| Référence juridique | Décret du 27 mars 2026 portant migration de la télévision analogique vers la TNT, publié au *Moniteur*, 181ᵉ année, Spécial n° 17, du 31 mars 2026, vérifié sur le texte officiel fourni par le groupe. Ses dispositions (canaux 2 à 19 pour la TNT en clair, extinction progressive au plus tard le 30 septembre 2027, stations converties en éditeurs de service, simulcast de trois mois à l’article 11) remplacent ce que les documents tiraient de la presse ; fiche dans [16-decret-migration-tnt.md](16-decret-migration-tnt.md). |
| Phases 5 et 6 | La phase 5 couvre la recette du PFE (S19–S24) et propose un protocole de recette du réseau TNT, sans seuil chiffré ni engagement des institutions. La phase 6 est un cadre d’évaluation à remplir après la soutenance ; aucun résultat n’est prérempli. |
| Découpage de la tranche « Tâches suivies » | Tâches, affectations, états, approbation et refus de clôture, blocage, historique d’abord ; dépendances, activités et liens vers les exigences dans la tranche suivante. |

## Questions à confirmer

1. **Phases :** le regroupement des semaines en phases n’est pas encore défini. Aucune phase officielle ne sera préremplie avant validation.
2. **Semaines associées aux exigences :** le tableau de couverture donne les semaines principales, tandis que le calendrier hebdomadaire rattache aussi E3–E7 à l’étude TNH en S7 et E8 à la collecte en S3. Les deux sont conservées séparément.
3. **Déploiement :** confirmer que le pilote Neon WebSocket convient au déploiement Vercel choisi.
4. **Schéma de données :** valider la proposition de [09-proposition-schema-donnees.md](09-proposition-schema-donnees.md) avant la création des migrations.

## Hypothèses à éviter

- Ne pas créer d’adresses électroniques ni de mots de passe fictifs.
- Ne pas transformer la liste de phases candidate en structure officielle.
- Ne pas calculer d’avancement réel autrement que par la règle validée (livrables liés approuvés).
- Ne pas inventer les dates calendaires de S1 à S24.
- Ne pas stocker de pièces jointes dans le MVP.
