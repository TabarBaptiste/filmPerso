# Bobine

Catalogue de films en Angular 22 : films à l'affiche, à venir, les plus regardés de la semaine, fiche détaillée avec bande-annonce et plateformes de streaming, recherche, et une liste personnelle « à voir / vus ».

Les données viennent de [TMDB](https://www.themoviedb.org). Le navigateur n'appelle jamais TMDB directement : un serveur Express, livré avec le rendu serveur d'Angular, expose une petite API `/api` et garde la clé côté serveur.

Ce dépôt contenait auparavant **MovieLDV**, un projet Angular 15 réalisé en 2023. Son code reste dans l'historique git (commit `e7bbc03`).

## Stack

| Partie           | Choix                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Front            | Angular 22, composants standalone, signals (`signal`, `computed`, `linkedSignal`, `httpResource`), sans zone.js, contrôle de flux `@if` / `@for` / `@defer` |
| Rendu            | SSR avec hydratation incrémentale (`@defer (hydrate on viewport)`), relecture des événements, cache de transfert HTTP                                       |
| Routage          | Chargement différé de chaque page, paramètres d'URL liés aux `input()` des composants, transitions de vue                                                   |
| Images           | `NgOptimizedImage` avec un loader TMDB qui choisit la taille d'image adaptée                                                                                |
| Serveur          | Express 5 : API `/api` (validation des paramètres, cache mémoire, en-têtes `Cache-Control` pour le CDN)                                                     |
| Qualité          | TypeScript strict, ESLint (angular-eslint, règles d'accessibilité des templates), Prettier, Vitest                                                          |
| CI / hébergement | GitHub Actions (lint, tests, build), Vercel                                                                                                                 |

## Démarrer

Prérequis : Node 22 ou plus récent, pnpm 10 (`corepack enable`) et un jeton TMDB (gratuit, sur [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)).

```bash
pnpm install
cp .env.example .env   # puis renseigner TMDB_ACCESS_TOKEN
pnpm start             # http://localhost:4200
```

| Commande         | Rôle                                          |
| ---------------- | --------------------------------------------- |
| `pnpm start`     | Serveur de développement avec SSR et API      |
| `pnpm test`      | Tests unitaires (Vitest)                      |
| `pnpm lint`      | ESLint                                        |
| `pnpm build`     | Build de production dans `dist/bobine`        |
| `pnpm start:ssr` | Lance le build de production sur le port 4000 |
| `pnpm check`     | Lint, tests et build à la suite               |

## Variables d'environnement

| Nom                 | Rôle                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `TMDB_ACCESS_TOKEN` | Jeton d'accès en lecture TMDB (v4). Recommandé.                                          |
| `TMDB_API_KEY`      | Clé API v3, utilisée si le jeton est absent.                                             |
| `TMDB_REGION`       | Pays pour les sorties en salle, les classifications et les plateformes. `FR` par défaut. |

Sans clé, l'application démarre mais les routes `/api` répondent 503 et les pages affichent un message d'erreur.

## API

| Route                                      | Réponse                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `GET /api/trending`                        | Films les plus regardés de la semaine                                                                   |
| `GET /api/movies?list=&genre=&year=&page=` | Catalogue. `list` vaut `popular`, `now_playing`, `upcoming` ou `top_rated`                              |
| `GET /api/movies/:id`                      | Fiche complète : distribution, réalisation, bande-annonce, classification, plateformes, recommandations |
| `GET /api/search?q=&page=`                 | Recherche par titre                                                                                     |
| `GET /api/genres`                          | Liste des genres                                                                                        |

Les réponses TMDB sont converties en types propres à l'application (`src/app/core/models.ts`), partagés entre le serveur et le front.

## Organisation du code

```
api/ssr.mjs              fonction Vercel qui appelle le serveur Express
src/server.ts            serveur Express : /api, fichiers statiques, rendu Angular
src/server/              client TMDB, cache, validation des paramètres, conversion des réponses
src/app/core/            modèles, ressources HTTP, liste personnelle, mise en forme
src/app/shared/          composants réutilisables (carte, rangée, grille, affiche, pagination…)
src/app/layout/          en-tête et pied de page
src/app/pages/           accueil, catalogue, fiche film, recherche, ma liste, 404
```

## Déploiement sur Vercel

1. Importer le dépôt dans Vercel. `vercel.json` fixe la commande de build et le dossier publié.
2. Ajouter `TMDB_ACCESS_TOKEN` dans les variables d'environnement du projet.
3. Pour un domaine personnalisé, l'ajouter aussi à `security.allowedHosts` dans `angular.json` : le serveur Angular refuse les requêtes dont l'en-tête `Host` n'est pas listé.

Les fichiers statiques passent par le CDN de Vercel. Toutes les autres requêtes vont à la fonction `api/ssr.mjs`.

## Crédits

Données et images : TMDB. Bobine utilise l'API TMDB sans être approuvé ni certifié par TMDB. Disponibilités en streaming : JustWatch, via TMDB.
