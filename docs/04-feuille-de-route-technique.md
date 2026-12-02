# Feuille de route technique

## État d’avancement

La première tranche fournit le socle visuel : App Router Next.js/TypeScript, tableau de bord en français, illustrations vectorielles dédiées, mise en page responsive, démonstration locale de l’animation de progression avec pourcentage simulé (exigences satisfaites sur 9), fiche projet, pages de planification et d’exigences, consultation filtrable des responsabilités et des livrables, calendrier des quatre revues prévues et présentation de l’équipe. Les cartes d’exploration du tableau de bord ouvrent directement les pages correspondantes. Le pourcentage de la démo n’est pas une donnée de progression réelle. L’authentification, la persistance et les opérations métier restent à venir.

## Étape 1 — Fermer les décisions métier

Répondre aux questions de [02-decisions-et-questions.md](02-decisions-et-questions.md), notamment transitions du statut Bloquée, critère de satisfaction des exigences, accès aux comptes, phases et référence juridique.

## Étape 2 — Valider l’architecture détaillée

- Application web Next.js et TypeScript, déployée comme un monolithe modulaire.
- Backend organisé autour du domaine et des cas d’usage, avec adaptateurs de persistance et routes de présentation.
- Frontend inspiré de FSD : app, pages, widgets, features, entities et shared selon les besoins réels.
- PostgreSQL sur Neon avec Drizzle et migrations SQL versionnées recommandés ; pilote WebSocket recommandé pour les opérations multi-tables transactionnelles.
- Better Auth recommandé si chaque personne peut disposer d’un courriel unique ; le responsable créera les comptes. La disponibilité des courriels et la remise des accès restent à confirmer.
- Autorisations vérifiées côté serveur ; aucune logique de permission ne repose seulement sur l’interface.

## Étape 3 — Modèle métier et données initiales

Valider le modèle métier avant de définir les relations entre projet, membres, exigences, semaines, activités, tâches, affectations, dépendances, livrables, soumissions, revues, commentaires, jalons et journal d’activité. Ajouter les contraintes d’intégrité et initialiser les données à partir de [05-calendrier-projet.md](05-calendrier-projet.md).

Un premier brouillon métier, sans choix SQL ni migration, est consigné dans [08-proposition-modele-metier.md](08-proposition-modele-metier.md). Il doit être validé avant de réaliser cette étape.

## Étape 4 — Livraison progressive

1. Accès, rôles et fiche projet.
2. Exigences, semaines, activités, jalons et import du plan.
3. Tâches, affectations, dépendances, transitions et approbation.
4. Livrables, soumissions, revues et historique.
5. Commentaires et tableaux de suivi.

Chaque tranche est présentée et validée avant une implémentation importante. Les règles métier importantes et les contrôles d’accès sont couverts par tests unitaires et d’intégration.

## Étape 5 — Préparation au déploiement

Configurer les variables d’environnement sans secrets dans le dépôt, tester les migrations, vérifier les permissions et le pooling Neon, puis documenter le déploiement Vercel. Les fichiers restent hors du MVP ; les futures pièces jointes devront utiliser un stockage objet adapté.
