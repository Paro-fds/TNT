# Feuille de route technique

## État d’avancement

La première tranche fournit le socle visuel : App Router Next.js/TypeScript, tableau de bord en français, illustrations vectorielles dédiées, mise en page responsive, démonstration locale de l’animation de progression avec pourcentage simulé (exigences satisfaites sur 9), fiche projet, pages de planification et d’exigences, consultation filtrable des responsabilités et des livrables, calendrier des quatre revues prévues et présentation de l’équipe. Les cartes d’exploration du tableau de bord ouvrent directement les pages correspondantes. Le pourcentage de la démo n’est pas une donnée de progression réelle. L’authentification, la persistance et les opérations métier restent à venir.

## Étape 1 — Fermer les décisions métier

Fait pour les comptes et l’accès initial, le statut Bloquée et le refus de clôture, le critère de satisfaction des exigences et le modèle métier. Récupération d’accès et suites d’un rejet de livrable tranchées depuis. Référence juridique vérifiée sur le texte du décret. Restent ouverts : phases (voir [02-decisions-et-questions.md](02-decisions-et-questions.md)).

## Étape 2 — Valider l’architecture détaillée

- Application web Next.js et TypeScript, déployée comme un monolithe modulaire.
- Backend organisé autour du domaine et des cas d’usage, avec adaptateurs de persistance et routes de présentation.
- Frontend inspiré de FSD : app, pages, widgets, features, entities et shared selon les besoins réels.
- PostgreSQL sur Neon avec Drizzle et migrations SQL versionnées recommandés ; pilote WebSocket recommandé pour les opérations multi-tables transactionnelles.
- Better Auth retenu (courriels uniques confirmés) ; le responsable crée les comptes avec un mot de passe temporaire à changer à la première connexion.
- Autorisations vérifiées côté serveur ; aucune logique de permission ne repose seulement sur l’interface.

## Étape 3 — Modèle métier et données initiales

Valider le modèle métier avant de définir les relations entre projet, membres, exigences, semaines, activités, tâches, affectations, dépendances, livrables, soumissions, revues, commentaires, jalons et journal d’activité. Ajouter les contraintes d’intégrité et initialiser les données à partir de [05-calendrier-projet.md](05-calendrier-projet.md).

Le modèle métier [08-proposition-modele-metier.md](08-proposition-modele-metier.md) est validé. Le schéma proposé est dans [09-proposition-schema-donnees.md](09-proposition-schema-donnees.md) et doit être validé avant la création des migrations.

## Étape 4 — Livraison progressive

1. Accès, rôles et fiche projet. **Accès et rôles en place** : connexion Better Auth, mot de passe temporaire à changer, pages protégées côté serveur, création des comptes par le responsable, réinitialisation d’un mot de passe oublié (responsable depuis `/equipe`, commande `npm run auth:reset` en secours). La fiche projet lit encore les données statiques.
2. Exigences, semaines, activités, jalons et import du plan.
3. Tâches, affectations, dépendances, transitions et approbation. **Périmètre validé** (voir `docs/02`) : 3a tâches, affectations, états, approbation et refus de clôture, blocage, historique, création depuis le plan ; 3b dépendances, activités et liens vers les exigences. **3a réalisée** : registre, création (dont depuis le plan), modification, suppression, affectations, transitions, approbation et refus de clôture, blocage avec motif, historique. **3b réalisée** : dépendances entre tâches (démarrage conditionné, cycles refusés), activités par semaine (`/taches/activites`), liens vers les exigences (traçabilité, filtre du registre), journalisés dans `activity_event`.
4. Livrables, soumissions, revues et historique. **Réalisée** : livrables suivis, soumissions versionnées, revues de l’encadreur, réouverture d’un rejet par le responsable, file d’examen et historique sur `/revues`, satisfaction calculée et avancement réel sur `/exigences` (le tableau de bord suivra).
5. Commentaires et tableaux de suivi. **Tableau de bord réalisé** : signal de progression et pourcentage réels, cartes chiffrées, « À faire pour vous » selon le rôle (sans retards tant que la date de démarrage est inconnue). **Commentaires réalisés** : fils sur tâches, livrables et rencontres, jamais modifiés ni supprimés.

Chaque tranche est présentée et validée avant une implémentation importante. Les règles métier importantes et les contrôles d’accès sont couverts par tests unitaires et d’intégration.

## Étape 5 — Préparation au déploiement

Configurer les variables d’environnement sans secrets dans le dépôt, tester les migrations, vérifier les permissions et le pooling Neon, puis documenter le déploiement Vercel. Les fichiers joints aux versions de livrables sont stockés dans un espace Vercel Blob privé (variable `BLOB_READ_WRITE_TOKEN`) ; la base n’en garde que la fiche (`file_attachment`).
