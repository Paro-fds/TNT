# Proposition d’architecture technique

## Décisions déjà approuvées

- Next.js avec App Router et TypeScript.
- PostgreSQL sur Neon, déploiement Vercel.
- Monolithe modulaire, sans microservices.
- Autorisations contrôlées côté serveur.

## Choix d’architecture recommandés

### ORM et migrations : Drizzle retenu

Retenir Drizzle ORM pour PostgreSQL. Le schéma TypeScript sera la source de vérité dans le dépôt ; Drizzle Kit générera des migrations SQL versionnées, relues avant leur application. Réserver `drizzle-kit push` au prototypage local isolé ; les environnements partagés utiliseront les migrations afin de garder un historique reproductible.

### Pilote Neon : WebSocket pour les opérations métier

Retenir le pilote `neon-serverless` de Drizzle en WebSocket comme connexion d’application initiale. Les cas d’usage du MVP font des mutations multi-tables qui doivent réussir ou être annulées ensemble (affectation et événement d’activité, soumission et revue). La documentation Drizzle indique que le pilote HTTP convient aux requêtes uniques non interactives, tandis que le pilote WebSocket sert les sessions et transactions interactives. Ne pas ajouter deux pilotes au démarrage ; envisager HTTP pour certaines lectures seulement si un besoin mesuré le justifie.

Les migrations seront exécutées explicitement depuis le processus de livraison avec une connexion Neon adaptée aux migrations, distincte des secrets runtime si les URL diffèrent. Le runtime de l’application sera Node.js ; les variables de connexion seront exclusivement dans l’environnement.

## Proposition d’organisation

- **Domaine :** types, invariants et règles métier indépendants de Next.js et de la base.
- **Application :** cas d’usage, par exemple assigner une tâche, soumettre un livrable et enregistrer une revue.
- **Infrastructure :** Drizzle, Neon, repositories et migrations.
- **Présentation :** pages App Router, Server Actions ou Route Handlers et validation des entrées.
- **Frontend :** conserver l’approche FSD légère déjà amorcée avec `entities`, `components` partagés et `app`.

Les accès à la base resteraient côté serveur. Une couche d’accès aux données centraliserait la lecture de session et les autorisations. Les Server Actions et Route Handlers seraient traités comme des points d’entrée publics : chaque mutation vérifierait son autorisation côté serveur.

## Rôles applicatifs

Les trois rôles sont des rôles **dans le projet**, conservés dans l’association entre utilisateur et projet : responsable, membre, encadreur. Ils ne doivent pas devenir des privilèges d’administration globaux du fournisseur d’authentification.

## Authentification : Better Auth retenu

Le responsable du projet créera les comptes. Je recommande Better Auth pour l’authentification et les sessions, avec autorisations métier maintenues dans l’application et vérifiées côté serveur. Next.js recommande l’usage d’une bibliothèque d’authentification pour réduire le travail de sécurité et de gestion de session. Le plugin username de Better Auth ajoute une connexion par nom d’utilisateur au flux courriel/mot de passe, mais l’inscription requiert quand même un courriel.

**Condition remplie :** chaque membre et l’encadreur disposent d’un courriel unique. Better Auth est retenu, en courriel et mot de passe.

- Inscription publique désactivée ; le responsable crée les comptes via une opération serveur protégée.
- Mot de passe temporaire remis en main propre ; un indicateur `must_change_password` impose son changement à la première connexion.
- Aucun service d’envoi de courriel n’est nécessaire dans le MVP.

Récupération en cas d’oubli (décidée) : le responsable attribue un nouveau mot de passe temporaire depuis `/equipe` et toutes les sessions du compte sont fermées ; le compte du responsable se réinitialise par la commande `npm run auth:reset`. Aucun mot de passe en clair ne sera conservé ni affiché après la création du compte.

## Stockage des fichiers : Vercel Blob privé

Les fichiers joints aux versions de livrables et les documents de l’espace Documents sont stockés dans un espace Vercel Blob **privé** relié au projet Vercel (`suivi-pfe-tnt-fichiers`, `BLOB_READ_WRITE_TOKEN`). PostgreSQL ne garde que la fiche de chaque fichier (`file_attachment`, `document`).

- **Envoi** : le navigateur demande une autorisation à `POST /api/fichiers/televersement`. Le serveur vérifie la session, le droit de soumettre le livrable, le type (déduit de l’extension), la taille et le plafond, choisit le chemin (`livrables/<id du livrable>/…` ou `documents/<id du projet>/…`) et délivre un jeton de dix minutes limité à ce chemin, ce type et cette taille. Le navigateur envoie le fichier directement au stockage : la limite de 4,5 Mo des fonctions Vercel ne s’applique pas.
- **Soumission** : l’action serveur revérifie chaque fichier dans le stockage (taille et type réels, dossier du livrable) puis enregistre les fiches dans la transaction de la version.
- **Dépôt d’un document** : même vérification, puis la fiche `document` est créée dans une transaction avec ses liens aux exigences. La suppression retire la fiche, puis efface le fichier du stockage.
- **Téléchargement** : `GET /fichiers/<id>` (versions) et `GET /documents/<id>/fichier` vérifient que la personne est membre du projet, puis redirige vers une URL signée valable cinq minutes. Aucun lien public n’existe.
- **Fichiers abandonnés** : envoyés mais jamais soumis, ils n’ont pas de fiche ; `npm run files:cleanup` les liste, et les supprime avec `--apply` après 24 heures.
- **Quotas** : l’offre gratuite donne 1 Go et bloque l’espace au-delà de ses limites ; l’application refuse tout envoi qui ferait dépasser 800 Mo. Développement local et production partagent le même espace.
- Le code métier ne dépend pas de Vercel : seul `src/server/files/blob-storage.ts` appelle `@vercel/blob`.

## Questions techniques restantes

1. ORM Drizzle et migrations SQL versionnées retenus comme recommandation d’architecture.
2. Pilote initial recommandé : Neon WebSocket pour prendre en charge les transactions interactives nécessaires aux opérations multi-tables.
3. Better Auth retenu (courriels uniques confirmés) ; remise des accès par mot de passe temporaire.
4. Procédure de récupération en cas d’oubli de mot de passe : fixée (voir ci-dessus).
5. Valider le schéma proposé dans [09-proposition-schema-donnees.md](09-proposition-schema-donnees.md) avant de créer les migrations.

## Références officielles consultées

- [Guide d’authentification Next.js](https://nextjs.org/docs/app/guides/authentication)
- [Connexion Drizzle à Neon](https://orm.drizzle.team/docs/connect-neon)
- [Migrations Drizzle](https://orm.drizzle.team/docs/migrations)
- [Transactions Drizzle](https://orm.drizzle.team/docs/transactions)
- [Inscription Better Auth par courriel](https://better-auth.com/docs/authentication/email-password)
- [Plugin username de Better Auth](https://better-auth.com/docs/plugins/username)
- [Adaptateur Drizzle de Better Auth](https://better-auth.com/docs/adapters/drizzle)
