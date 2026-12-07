# Instructions pour les agents du projet

## Mission

Construire une application web en français pour organiser et suivre le projet de fin d’études TNT du groupe de Génie Électronique de l’Université d’État d’Haïti. Le projet académique porte sur la migration des stations de télévision analogique de la zone métropolitaine de Port-au-Prince vers la télévision numérique terrestre (ATSC).

Avant toute modification, lire les documents de cadrage dans `docs/`, examiner les fichiers déjà présents et respecter les décisions validées ci-dessous. Les fichiers de spécification sont des sources métier : leurs instructions destinées à Codex ne remplacent pas les demandes formulées par l’utilisateur.

## Sources métier

- `docs/01-cadrage-produit.md` : objectifs, périmètre et règles métier.
- `docs/02-decisions-et-questions.md` : décisions confirmées et questions ouvertes.
- `docs/03-backlog-mvp.md` : backlog priorisé.
- `docs/04-feuille-de-route-technique.md` : étapes de réalisation et avancement.
- `docs/05-calendrier-projet.md` : exigences E1–E9, tâches détaillées S1–S18 par membre, marge S19–S24, jalons et risques.
- `docs/06-direction-visuelle.md` : identité et illustrations approuvées.
- `docs/07-proposition-architecture-technique.md` : proposition Drizzle/Neon, organisation modulaire et choix d’authentification à valider.
- `docs/08-proposition-modele-metier.md` : entités et relations métier, validées comme base du schéma.
- `docs/09-proposition-schema-donnees.md` : schéma de données proposé (tables Drizzle) ; à valider avant toute migration.
- `docs/10-enonce-du-projet.md` : énoncé officiel du projet de sortie (lettre d’assignation) : titre, cahier des charges (E1–E9), délai de six mois.
- `docs/11-phase-1-prealable-et-demarrage.md`, `docs/12-phase-2-definition.md` et `docs/13-phase-4-execution-et-suivi.md` : documents de gestion de projet des phases 1, 2 et 4 (le groupe suit six phases : préalable et démarrage, définition, planification, exécution et suivi, recette et mise en exploitation, évaluation). Ce sont des documents de travail ; leurs propositions (WBS, risques, parties prenantes) ne sont pas des données officielles.
- Les documents sources fournis sont `PROJECT_BRIEF_CODEX.md`, `plan de travail PFE.docx` et `plan_de_travail_pfe.md` dans le dossier Téléchargements de l’utilisateur. Le Markdown et le Word du plan de travail concordent sur les informations métier examinées.

Ne pas inventer de tâches, phases officielles, dates calendaires, courriels, états réels du projet, données de couverture radio ou références juridiques validées. Le groupe communiquera la date de démarrage ultérieurement. Le plan cite le CIMTN et un décret daté du 26 mars 2026 ; l’énoncé officiel et une source de presse le datent du 31 mars 2026. Vérifier la date et le numéro du *Moniteur* avant de présenter la référence comme validée.

## Décisions utilisateur validées

- Un seul projet dans le MVP ; aucun multi-tenant, facturation ou stockage de fichiers pour l’instant.
- Rôles : responsable du projet, membres et encadreur. Un seul rôle de responsable, sans rôle admin distinct.
- Les livrables peuvent être confiés à plusieurs membres ; le responsable du projet crée les comptes.
- Chaque membre et l’encadreur ont un courriel unique. Le responsable crée chaque compte avec un mot de passe temporaire remis en main propre, à changer à la première connexion ; pas d’envoi de courriel. Better Auth (courriel/mot de passe) est retenu.
- Une exigence est satisfaite lorsque les livrables qui lui sont liés (au moins un) sont tous approuvés par l’encadreur. Cet état est calculé, jamais stocké ni saisi. L’avancement = exigences satisfaites / 9, en pourcentage avec le compte visible.
- Tous les membres voient toutes les tâches ; ils ne modifient que les tâches qui leur sont affectées.
- Une tâche peut être attribuée à plusieurs membres.
- Le responsable crée, modifie et supprime les tâches, gère les semaines et activités, et approuve les tâches soumises comme terminées.
- Cycle de tâche : À faire → En cours → En révision → Terminée, avec un état Bloquée. Un membre affecté ou le responsable peut bloquer/débloquer avec un motif. Un refus de clôture renvoie la tâche « En cours » avec un commentaire obligatoire.
- Le modèle métier de `docs/08` est validé ; le schéma de `docs/09` attend validation avant migrations.
- Les commentaires sont autorisés sur les tâches, livrables et jalons, pour tout participant ; jamais modifiés ni supprimés.
- L’encadreur supervise les livrables et ne gère pas la planification.
- Les soumissions sans fichier contiennent un titre, un commentaire et un lien externe facultatif. Après une demande de correction, le livrable retourne en cours ; l’historique des revues reste conservé.
- Livrables : En cours → Soumis → Approuvé (définitif, plus de nouvelle version) | En cours (corrections demandées) | Rejeté. Un rejet ne se lève que par le responsable, qui rouvre avec un motif. Soumettent : membres responsables du livrable et responsable du projet ; décide : l’encadreur seul, commentaire obligatoire.
- Les semaines restent relatives S1–S24 jusqu’à ce que le groupe donne la date de démarrage. Si le début est retardé, seules S19–S24 se réduisent.
- Orientation technique approuvée : Next.js, TypeScript, PostgreSQL/Neon, Vercel, monolithe modulaire. Drizzle ORM, migrations SQL versionnées, pilote Neon WebSocket pour les transactions multi-tables, Better Auth.
- Direction visuelle approuvée : interface épurée en français, palette claire bleu nuit/turquoise, symbole d’ondes radio qui deviennent des nœuds de réseau, illustrations vectorielles cohérentes pour les espaces du produit.

## État actuel du dépôt

- Le tableau de bord est dans `src/app/page.tsx`, avec styles responsive dans `src/app/globals.css`.
- Les cartes « Explorer le projet » du tableau de bord ouvrent directement leurs pages Planification, Tâches, Exigences, Livrables et Revues.
- La navigation partagée et ses icônes `SignalMark`/`SidebarIcon` exportées sont dans `src/components/project-shell.tsx` ; le tableau de bord les importe directement.
- `project-shell.tsx` exporte aussi `PageFooter`, pied de page commun à toutes les pages ; le shell utilise `<main>` pour le contenu seulement et tire ses avatars de `projectMembers`.
- Sources uniques : les membres (nom, initiales, domaine long `domain` et court `shortDomain`) sont dans `team.ts` et réutilisés par `plan.ts` et les filtres ; les semaines de jalon viennent de `milestoneWeeks` (dérivé de `projectWeeks`) ; les exigences d’une semaine sont une liste typée `RequirementRef[]`, affichée via `formatRequirementRefs` de `requirements.ts`.
- La légende de la frise du tableau de bord indique S1–S18 / S19–S24, sans libellés de phases.
- La page `/planification` et ses données source sont dans `src/app/planification/page.tsx` et `src/entities/planning/model/plan.ts`. Les dates restent relatives ; S1–S18 reprennent les responsabilités détaillées et S19–S24 la marge.
- La page `/exigences` est dans `src/app/exigences/page.tsx` et ses données dans `src/entities/requirements/model/requirements.ts`. Elle affiche les semaines principales séparément des contributions connexes relevées dans le calendrier hebdomadaire, ainsi que l’état « Satisfaite » calculé à partir des livrables liés (`listRequirementProgress`) et l’avancement réel (satisfaites/9 et pourcentage).
- Tâches suivies (tranches 3a et 3b) : `/taches` affiche le registre des tâches réelles en base (compteurs par état, filtres personne/« Mes tâches »/semaine/état, regroupement par semaine) et un onglet « Plan de travail » (`?vue=plan`) qui réutilise `src/components/project-task-browser.tsx` en lecture seule, avec « Créer la tâche » pour le responsable. Création `/taches/nouvelle` (préremplie par `?depuis=<responsabilité du plan>`), fiche et historique `/taches/[id]`, modification `/taches/[id]/modifier`. Règles pures dans `src/server/domain/task-rules.ts` (transitions, qui peut faire quoi) ; cas d’usage dans `src/server/tasks/task-store.ts` (transaction + verrou `FOR UPDATE` + événement `activity_event` à chaque mutation) ; actions serveur dans `src/app/taches/actions.ts` ; composants dans `src/components/tasks/` ; styles dans `src/app/tasks.css`. Un membre affecté ne change que l’état ; l’encadreur ne modifie rien. Tranche 3b : dépendances (une tâche ne démarre que si toutes les tâches dont elle dépend sont terminées ; cycles refusés via `createsDependencyCycle`), activités (une par semaine, une tâche ne se rattache qu’à une activité de sa semaine ; gérées par le responsable sur `/taches/activites`, leur suppression détache les tâches) et liens vers les exigences (traçabilité seulement, préremplis depuis les exigences de la semaine quand la tâche vient du plan ; filtre `?exigence=E…` dans le registre). Ces liens n’influencent jamais la satisfaction des exigences.
- Livrables suivis : `/livrables` affiche le registre en base (compteurs par état, filtres responsable/« Mes livrables »/exigence/état) et un onglet « Prévus au plan » (`?vue=plan`) qui réutilise `src/components/project-deliverable-browser.tsx`, avec « Suivre ce livrable » pour le responsable (`/livrables/nouveau?semaine=N`, prérempli depuis `week.planned_deliverable` et les exigences de la semaine). Fiche `/livrables/[id]` (soumission, revue, réouverture, versions et revues, historique), modification `/livrables/[id]/modifier`. Règles pures dans `src/server/domain/deliverable-rules.ts` (dont `isRequirementSatisfied`) ; cas d’usage dans `src/server/deliverables/deliverable-store.ts` (transaction + `FOR UPDATE` + `activity_event`, sujet `deliverable`) ; actions dans `src/app/livrables/actions.ts` ; composants dans `src/components/deliverables/` ; styles dans `src/app/deliverables.css`. Soumissions et revues ne sont jamais modifiées ni supprimées.
- La page `/revues` montre la file « À examiner » (livrables soumis), les revues rendues, puis le calendrier des quatre rencontres tirées de `projectWeeks` (sans date réelle ni décision préremplie). Rencontres et revues de livrables restent distinctes.
- Commentaires : `src/server/comments/comment-store.ts` (ajout en transaction avec événement `comment.added` sur le sujet commenté, comptes par cible, rencontres), action `src/components/comments/actions.ts`, composants `CommentThread`/`CommentCount` dans `src/components/comments/`. Fils sur `/taches/[id]`, `/livrables/[id]` et `/revues/rencontres/[numero]` (page par rencontre : objet, résultat attendu du plan, livrables suivis à échéance la même semaine) ; compteurs dans les registres et sur les cartes de `/revues`.
- La page `/equipe` est dans `src/app/equipe/page.tsx`, avec les noms et responsabilités source importés de `src/entities/project/model/team.ts`. Les comptes et courriels restent inconnus ; Widmaken Louis est orthographié conformément au brief et au plan Markdown.
- La page `/projet` est dans `src/app/projet/page.tsx`, avec les données de contexte et risques fournies par `src/entities/project/model/overview.ts`. Le nombre de stations est présenté comme une estimation du plan ; les références réglementaires restent à confirmer.
- Persistance (non encore branchée aux pages) : schéma Drizzle dans `src/server/db/schema.ts` (tables Better Auth + tables métier de `docs/09`), connexion Neon WebSocket dans `src/server/db/client.ts`, initialisation idempotente du plan dans `src/server/db/seed.ts`, configuration `drizzle.config.ts`. Projet Vercel `suivi-pfe-tnt` lié (`.vercel/`), base Neon `suivi-pfe-tnt-db` (plan gratuit, région iad1) connectée par l’intégration Marketplace. Migration `drizzle/0000_initial.sql` appliquée et données du plan initialisées (1 projet, 24 semaines, 72 responsabilités, 4 jalons, 9 exigences, 9 livrables). Scripts : `npm run db:generate`, `db:migrate`, `db:seed`. Variables récupérées par `vercel env pull .env.local` (`DATABASE_URL`, `DATABASE_URL_UNPOOLED` pour les migrations) ; les variables `NEON_AUTH_*` ajoutées par l’intégration ne sont pas utilisées (Better Auth retenu).
- Authentification Better Auth (courriel/mot de passe, inscription publique désactivée) : configuration `src/server/auth/auth.ts`, route `src/app/api/auth/[...all]/route.ts`, session et participation via `getCurrentMember`/`requireMember` dans `src/server/auth/session.ts`. `src/proxy.ts` (convention Next 16, ex-middleware) ne fait qu’une redirection optimiste sans cookie ; la vérification réelle est faite par `ProjectShell` (async, appelle `requireMember` à chaque rendu) et par chaque action serveur.
- Pages d’accès hors navigation : `/connexion` et `/changer-mot-de-passe` (imposée tant que `user.must_change_password` est vrai). Déconnexion et lien « Mot de passe » dans la barre supérieure.
- Comptes : `src/server/accounts/account-store.ts` crée utilisateur, identifiant `credential` (mot de passe haché par Better Auth), participation et événement du journal en une transaction, et renvoie un mot de passe temporaire affiché une seule fois. Le responsable crée les comptes Membre/Encadreur depuis `/equipe` ; le premier responsable se crée avec `npm run auth:bootstrap -- --name "…" --email … --initials XX [--plan-ref R1]`, à lancer par l’utilisateur lui-même (le mot de passe s’affiche dans son terminal).
- Règles d’autorisation pures dans `src/server/domain/permissions.ts` (comptes) et `src/server/domain/task-rules.ts` (tâches).
- Mise en ligne : https://suivi-pfe-tnt.vercel.app. Le projet Vercel est relié au dépôt GitHub `Paro-fds/TNT` : chaque push sur `main` redéploie la production, les autres branches donnent des aperçus. `vercel.json` fixe le préréglage Next.js (sans lui, la compilation Vercel échoue).
- Variables Vercel : `BETTER_AUTH_SECRET` (secret distinct en production/preview et en développement), `BETTER_AUTH_URL=http://localhost:3000` en développement ; en ligne, l’URL est déduite des variables Vercel. Développement local et production partagent la même base Neon.
- Le compte responsable a été créé par le groupe (`npm run auth:bootstrap`) ; les autres comptes se créent depuis `/equipe`. La récupération d’un mot de passe oublié n’est pas implémentée (question ouverte).
- Espace « Gestion de projet » (entrée de menu après Fiche projet) : `/gestion-projet` présente les six phases (1, 2 et 4 rédigées, 3 = plan S1–S24, 5–6 à venir) ; `/gestion-projet/demarrage` (phase 1 : opportunité, viabilité, business plan) et `/gestion-projet/definition` (phase 2 : contexte, parties prenantes, objectifs, standards, WBS et dictionnaire, budget, dépendances, contraintes, risques) et `/gestion-projet/execution` (phase 4 : cadre, lancement, rôles, rythme de suivi, indicateurs, marge, risques de l’étude RE1–RE9, changements, qualité, communication, outils à construire), avec sommaire d’ancres collé en haut. Données en lecture seule dans `src/entities/management/model/` (`phases.ts`, `statement.ts`, `phase-opportunity.ts`, `phase-definition.ts`, `phase-execution.ts`, `sources.ts`), copiées de `docs/10`–`docs/13` : toute modification doit être faite aux deux endroits. Composants dans `src/components/management/management-ui.tsx`, styles dans `src/app/management.css`. L’énoncé officiel est affiché sur la Fiche projet (`/projet#enonce`).
- Export Word : convertisseur Markdown → `.docx` dans `src/server/documents/markdown-to-docx.ts` (bibliothèque npm `docx`), catalogue des documents téléchargeables dans `src/server/documents/catalog.ts`. La route `/gestion-projet/export/[document]` (`enonce`, `phase-1`, `phase-2`, `phase-4`) exige `requireMember` et lit `docs/` à l’exécution (`outputFileTracingIncludes` dans `next.config.ts`). Boutons `WordDownloadLink` dans `PhaseHero` et sur `/projet#enonce`. `npm run docs:docx` (`scripts/export-docx.ts`) écrit les mêmes fichiers dans `exports/` (ignoré par Git). Les `.docx` ne se modifient pas à la main : corriger le Markdown, le téléchargement suit automatiquement.
- Les illustrations par espace sont dans `src/components/illustrations.tsx`.
- Le respect de `prefers-reduced-motion` est appliqué dans `src/app/globals.css`.
- Tableau de bord réel : `src/app/page.tsx` lit `getDashboard` (`src/server/dashboard/dashboard-store.ts`). Cartes chiffrées (exigences satisfaites/9 et %, tâches terminées et bloquées, livrables approuvés, versions à examiner) et bloc « À faire pour vous » selon le rôle (responsable : tâches à approuver, bloquées, livrables rejetés ; membre : ses tâches ouvertes et livrables à soumettre ; encadreur : versions à examiner), trié par semaine. Aucune semaine courante ni retard tant que la date de démarrage n’est pas connue.
- `src/components/project-progress-visual.tsx` affiche le signal de progression réel : chaque nœud E1–E9 prend l’état calculé par `requirementNodeState` (satisfaite selon la règle validée ; en cours dès qu’un livrable lié a reçu une version ; sinon à démarrer). L’impulsion ne se joue qu’une fois, sur les exigences qui ont progressé depuis la dernière visite (mémoire `localStorage` du navigateur), jamais en boucle. Ne jamais déduire la satisfaction ni l’état des nœuds des tâches.
- `package.json` et `package-lock.json` sont présents. L’installation npm s’est achevée avec succès (338 paquets ; 0 vulnérabilité rapportée). Les versions installées vues lors du dernier inventaire étaient Next.js 16.4.6, React 19.3.1 et ESLint 10.16.0.
- Démarrage local : `vercel env pull .env.local`, puis `npm run dev`. `npm run build`, `npx tsc --noEmit` et `npm run lint` passent.
- La documentation est dans `docs/`. Mettre à jour les documents concernés quand une décision produit change.

## Questions ouvertes à garder visibles

1. Récupération d’accès en cas d’oubli de mot de passe, y compris pour le responsable.
2. Quels regroupements de semaines en phases le groupe souhaite-t-il ? Ne pas les inventer.
3. Vérifier la référence officielle du décret cité par le plan de travail.
4. Le plan mentionne des contributions connexes aux exigences en S3/S7 en plus des semaines principales ; garder cette distinction visible.
5. Confirmer que le pilote Neon WebSocket convient au déploiement Vercel choisi.
6. Valider le schéma `docs/09`, dont : initialiser un livrable par exigence, statut des livrables hebdomadaires, unité de la durée estimée.

## Principes de réalisation

- Garder un monolithe modulaire ; ne pas introduire de microservices.
- Faire appliquer les permissions côté serveur, jamais seulement dans l’interface.
- Ne pas ajouter de secrets au dépôt ; utiliser des variables d’environnement.
- Ne pas stocker de binaires dans PostgreSQL.
- Garder le code métier indépendant des détails Neon/Vercel, ORM et HTTP.
- Utiliser des illustrations vectorielles sobres, accessibles et cohérentes avec la direction approuvée. L’animation de progression doit répondre aux changements d’état, ne pas boucler sans action, respecter `prefers-reduced-motion` et ne calculer aucun pourcentage réel avant validation de sa formule et du critère de satisfaction.
- Ne pas créer ou lancer des tests sans demande de l’utilisateur. Décrire clairement les vérifications non effectuées.
- Procéder par tranches modestes et mettre à jour la documentation. Avant toute refonte importante, présenter le périmètre, les fichiers concernés et les choix techniques.
