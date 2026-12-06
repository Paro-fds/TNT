# Suivi PFE TNT

Application de suivi du projet de fin d’études sur la migration des stations analogiques vers la télévision numérique terrestre.

## Démarrage local

Prérequis : Node.js 20.9 ou supérieur.

```bash
npm install
npm run dev
```

Ouvrir ensuite [http://localhost:3000](http://localhost:3000).

## Base de données (Neon)

1. Récupérer les variables : `vercel env pull .env.local` (projet Vercel `suivi-pfe-tnt`, base Neon liée), ou copier `.env.example` vers `.env.local` et renseigner `DATABASE_URL` et `DATABASE_URL_UNPOOLED`.
2. Appliquer les migrations : `npm run db:migrate`.
3. Initialiser les données du plan : `npm run db:seed` (relançable sans doublons).

## Premier accès

Aucun compte n’existe au départ. Le responsable du projet crée le sien une seule fois :

```bash
npm run auth:bootstrap -- --name "Prénom Nom" --email adresse@exemple.org --initials PN --plan-ref R1
```

Le mot de passe temporaire s’affiche une seule fois ; il doit être changé à la première connexion sur `/connexion`. Le responsable crée ensuite les comptes des membres et de l’encadreur depuis la page Équipe.

Après une modification de `src/server/db/schema.ts`, générer une nouvelle migration avec `npm run db:generate` et la relire avant de l’appliquer.

## État actuel

Le dépôt contient le cadrage fonctionnel dans `docs/`, un tableau de bord avec une démonstration locale du signal de progression, et des pages de projet, planification, exigences, tâches, livrables, revues prévues et équipe. Les informations affichées reprennent les sources fournies. Le schéma de base de données et la première migration sont prêts, mais les pages ne lisent pas encore la base ; la connexion, le changement de mot de passe et la création de comptes par le responsable sont en place.

## Documentation

- `docs/01-cadrage-produit.md` : objectif, périmètre et règles métier.
- `docs/02-decisions-et-questions.md` : décisions validées et clarifications restantes.
- `docs/03-backlog-mvp.md` : backlog priorisé.
- `docs/04-feuille-de-route-technique.md` : séquencement de réalisation.
- `docs/05-calendrier-projet.md` : exigences, semaines, responsabilités et jalons.
- `docs/06-direction-visuelle.md` : direction graphique et illustrations.
- `docs/07-proposition-architecture-technique.md` : choix techniques (Drizzle, Neon, Better Auth).
- `docs/08-proposition-modele-metier.md` : modèle métier validé.
- `docs/09-proposition-schema-donnees.md` : schéma de données proposé, à valider.
- `docs/10-enonce-du-projet.md` : énoncé officiel du projet de sortie (titre, cahier des charges, délai).
- `docs/11-phase-1-prealable-et-demarrage.md` : étude d’opportunité et de viabilité, business plan.
- `docs/12-phase-2-definition.md` : définition du projet de migration (acteurs, objectifs, standards, WBS, budget, dépendances, risques).
- `docs/13-phase-4-execution-et-suivi.md` : exécution et suivi de l’étude (lancement, rôles, réunions, indicateurs, marge, risques, changements, qualité, communication).

Export Word : dans l’application, les boutons « Télécharger en Word » (phases 1 et 2, énoncé sur la Fiche projet) génèrent le `.docx` à la demande à partir de `docs/10` à `docs/13`, pour les membres connectés. En local, `npm run docs:docx` produit les mêmes fichiers dans `exports/docx/` (dossier ignoré par Git) ; on peut aussi passer des fichiers : `npm run docs:docx -- docs/05-calendrier-projet.md`. Les diagrammes Mermaid deviennent des tableaux Word, les formules du texte mis en forme ; le Markdown reste la source.
