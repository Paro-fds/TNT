# Schéma de données

> Schéma validé par le groupe. Il traduit le modèle métier validé ([08-proposition-modele-metier.md](08-proposition-modele-metier.md)) en tables PostgreSQL décrites avec Drizzle ORM (`src/server/db/schema.ts`). La première migration est générée dans `drizzle/` ; elle sera appliquée lorsqu’une base Neon sera configurée.

## Conventions

- Identifiants `uuid` générés par la base ; horodatages `timestamptz` en UTC.
- Noms de tables et de colonnes en anglais `snake_case` ; libellés et valeurs affichées en français dans l’interface.
- Les états sont des énumérations PostgreSQL ; les règles de transition et les permissions sont appliquées par les cas d’usage côté serveur, pas par la base.
- Les semaines sont des numéros relatifs 1–24 ; aucune date calendaire n’est stockée tant que le démarrage n’est pas connu (`project.start_date` reste vide).
- L’état « satisfaite » d’une exigence n’est **pas stocké** : il est calculé à partir des revues de livrables, pour ne jamais diverger de la règle validée.

## Authentification (Better Auth)

Tables générées par Better Auth via son adaptateur Drizzle : `user`, `session`, `account`, `verification`. Un champ supplémentaire est ajouté :

| Table | Champ | Rôle |
| --- | --- | --- |
| `user` | `must_change_password boolean` | Vrai à la création par le responsable ; l’application impose le changement de mot de passe à la première connexion. |

L’inscription publique est désactivée : seul le responsable crée les comptes par une opération serveur protégée. Les rôles ne sont pas stockés dans `user` mais dans `project_member`.

## Tables métier

| Table | Colonnes principales | Contraintes |
| --- | --- | --- |
| `project` | `id`, `title`, `summary`, `start_date` (vide), `created_at` | Une seule ligne dans le MVP. |
| `project_member` | `id`, `project_id`, `user_id`, `role` (`responsable` / `membre` / `encadreur`), `plan_ref` (R1–R4, facultatif), `initials` | Unique (`project_id`, `user_id`) ; un seul `responsable` par projet (index unique partiel). |
| `requirement` | `id`, `project_id`, `ref` (E1–E9), `title`, `description`, `sort_order` | Unique (`project_id`, `ref`). |
| `requirement_week` | `requirement_id`, `week_number`, `kind` (`principale` / `connexe`) | Clé (`requirement_id`, `week_number`) ; conserve la distinction semaines principales / contributions connexes. |
| `week` | `project_id`, `number` (1–24), `title`, `kind` (`travail` / `marge`), `planned_deliverable` | Clé (`project_id`, `number`) ; contrôle 1 ≤ `number` ≤ 24. |
| `planned_responsibility` | `id`, `project_id`, `week_number`, `plan_ref` (R1–R4), `description` | Plan source S1–S18, en lecture seule ; distinct des tâches réelles. |
| `activity` | `id`, `project_id`, `week_number`, `title` | Référence `week`. |
| `milestone` | `id`, `project_id`, `week_number`, `number`, `subject` | Unique (`project_id`, `week_number`) : au plus un jalon par semaine. |
| `task` | `id`, `project_id`, `week_number` (obligatoire), `activity_id` (facultatif), `title`, `description`, `status`, `blocked_from_status`, `priority`, `due_week`, `estimated_hours` (heures), `planned_responsibility_id` (facultatif), `created_by`, `created_at`, `updated_at` | `status` : `a_faire` / `en_cours` / `en_revision` / `terminee` / `bloquee`. `blocked_from_status` mémorise l’état à rétablir au déblocage. |
| `task_assignment` | `task_id`, `member_id` | Clé composée ; seuls les membres du projet. |
| `task_dependency` | `task_id`, `depends_on_task_id` | Clé composée ; contrôle `task_id ≠ depends_on_task_id`. Les cycles sont refusés par le cas d’usage. |
| `task_requirement` | `task_id`, `requirement_id` | Traçabilité seulement ; n’influence pas la satisfaction. |
| `deliverable` | `id`, `project_id`, `title`, `description`, `due_week`, `status`, `created_at` | `status` : `en_cours` / `soumis` / `approuve` / `rejete`. |
| `deliverable_assignment` | `deliverable_id`, `member_id` | Clé composée. |
| `deliverable_requirement` | `deliverable_id`, `requirement_id` | Clé composée ; base du calcul de satisfaction. |
| `submission` | `id`, `deliverable_id`, `version`, `author_id`, `title`, `comment`, `external_url` (facultatif), `created_at` | Unique (`deliverable_id`, `version`) ; jamais modifiée ni supprimée. |
| `review` | `id`, `submission_id`, `reviewer_id`, `decision` (`approuve` / `corrections_demandees` / `rejete`), `comment`, `created_at` | Une revue par soumission ; jamais modifiée ni supprimée. |
| `file_attachment` | `id`, `project_id`, `submission_id`, `pathname` (unique, chemin dans Vercel Blob), `name` (nom d’origine), `content_type`, `size_bytes`, `created_at` | Fichier joint à une version, créé avec elle ; jamais modifié ni supprimé. Le contenu reste hors de PostgreSQL. Migration `0001_file_attachment`. |
| `document` | `id`, `project_id`, `author_id`, `title`, `description`, `category` (`sources` / `donnees` / `comptes_rendus` / `travail` / `autre`), `pathname` (unique), `file_name`, `content_type`, `size_bytes`, `created_at`, `updated_at` | Document de l’espace Documents ; l’auteur ou le responsable le modifie ou le supprime. Migration `0002_documents`. |
| `document_requirement` | `document_id`, `requirement_id` | Repérage seulement ; sans effet sur la satisfaction. |
| `comment` | `id`, `project_id`, `author_id`, `body`, `task_id` / `deliverable_id` / `milestone_id` / `document_id`, `created_at` | Exactement une cible renseignée (contrainte `CHECK`), avec de vraies clés étrangères. |
| `activity_event` | `id`, `project_id`, `actor_id`, `type`, `subject_type`, `subject_id`, `details` (jsonb), `created_at` | Journal en ajout seul : affectations, transitions, approbations, refus, revues. |

Les colonnes `author_id`, `reviewer_id`, `actor_id`, `created_by` et `member_id` référencent `project_member`.

## Règles calculées

- **Exigence satisfaite** : au moins un livrable lié, et tous les livrables liés ont le statut `approuve`.
- **Avancement** : nombre d’exigences satisfaites / 9, affiché en pourcentage avec le compte.

## Transactions

Les opérations multi-tables (changement d’état + événement du journal, soumission avec ses fichiers joints, revue + changement de statut du livrable) s’exécutent dans une transaction avec le pilote Neon WebSocket.

## Données initiales

Un script d’initialisation idempotent reprendra `src/entities/` : le projet, les exigences E1–E9 et leurs semaines, les 24 semaines (S19–S24 en marge), les responsabilités planifiées S1–S18 et les quatre jalons. Il crée aussi un livrable par exigence, repris du tableau de couverture, relié à son exigence et attendu à la dernière semaine principale de celle-ci. Les livrables hebdomadaires du plan restent une information de semaine (`week.planned_deliverable`) ; le responsable pourra en promouvoir en livrables suivis. Les comptes ne sont pas initialisés : le responsable les crée.

## Décisions intégrées

- Un livrable par exigence est initialisé à partir du tableau de couverture.
- Les livrables hebdomadaires restent une information de semaine.
- La durée estimée d’une tâche est exprimée en heures.
