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

## Authentification : recommandation et condition restante

Le responsable du projet créera les comptes. Je recommande Better Auth pour l’authentification et les sessions, avec autorisations métier maintenues dans l’application et vérifiées côté serveur. Next.js recommande l’usage d’une bibliothèque d’authentification pour réduire le travail de sécurité et de gestion de session. Le plugin username de Better Auth ajoute une connexion par nom d’utilisateur au flux courriel/mot de passe, mais l’inscription requiert quand même un courriel.

**Condition avant l’implémentation :** confirmer que chaque membre et l’encadreur peuvent disposer d’un courriel unique. N’inventer ni adresse ni mot de passe.

- **Courriels disponibles :** provisionnement des comptes par le responsable via une opération serveur protégée ; nom d’utilisateur possible en plus du courriel.
- **Pas de courriels disponibles :** ne pas détourner Better Auth avec des adresses factices ; comparer et valider une solution adaptée à des comptes username/mot de passe avant tout développement d’authentification.

La procédure de remise initiale des accès et de récupération reste à définir. Aucun mot de passe en clair ne sera conservé ou affiché.

## Questions techniques restantes

1. ORM Drizzle et migrations SQL versionnées retenus comme recommandation d’architecture.
2. Pilote initial recommandé : Neon WebSocket pour prendre en charge les transactions interactives nécessaires aux opérations multi-tables.
3. Valider la disponibilité des courriels avant d’arrêter l’authentification ; Better Auth est le choix recommandé si ces courriels sont disponibles.
4. Fixer la procédure initiale de remise des accès et de récupération.
5. Valider le modèle métier proposé dans [08-proposition-modele-metier.md](08-proposition-modele-metier.md) avant de définir le schéma de données.

## Références officielles consultées

- [Guide d’authentification Next.js](https://nextjs.org/docs/app/guides/authentication)
- [Connexion Drizzle à Neon](https://orm.drizzle.team/docs/connect-neon)
- [Migrations Drizzle](https://orm.drizzle.team/docs/migrations)
- [Transactions Drizzle](https://orm.drizzle.team/docs/transactions)
- [Inscription Better Auth par courriel](https://better-auth.com/docs/authentication/email-password)
- [Plugin username de Better Auth](https://better-auth.com/docs/plugins/username)
- [Adaptateur Drizzle de Better Auth](https://better-auth.com/docs/adapters/drizzle)
