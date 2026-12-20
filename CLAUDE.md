# Bobine : consignes pour les agents

- Langue : l'interface, les commentaires de code, les messages de commit et la documentation sont en français. Vouvoiement dans l'interface.
- Commits : messages en français au format Conventional Commits (`feat:`, `fix:`, `chore:`…). Ne jamais ajouter de ligne `Co-Authored-By` ni de mention d'un assistant ou d'un outil d'IA.
- Gestionnaire de paquets : pnpm uniquement (pas de `package-lock.json`).
- Avant de proposer un commit : `pnpm check` (lint, tests, build) doit passer.

## Architecture

- Angular 22 standalone, sans zone.js, `OnPush` par défaut. Utiliser les signals (`input()`, `output()`, `computed`, `linkedSignal`, `httpResource`), jamais `@Input()` ni `NgModule`.
- Contrôle de flux `@if` / `@for` / `@switch` / `@defer`, pas de `*ngIf`.
- L'état des pages filtrables vit dans l'URL (paramètres de requête liés aux `input()` par `withComponentInputBinding`).
- Le front appelle uniquement `/api/*`. Toute nouvelle donnée TMDB passe par `src/server/api.ts`, est validée dans `params.ts` et convertie dans `mappers.ts` vers un type de `src/app/core/models.ts`.
- Le code exécuté au rendu serveur ne doit pas toucher `window` ni `localStorage` sans vérifier la plateforme (voir `WatchlistStore`).

## Interface

- Thème sombre unique. Couleurs et tailles dans les variables de `src/styles.css` ; ne pas ajouter de couleur en dur dans un composant.
- Une seule couleur d'accent (`--accent`), réservée à l'action principale, à la sélection et au focus.
- Éviter : dégradés décoratifs, lueurs, badges, textes en capitales, trios de cartes identiques, icônes multicolores.
- Accessibilité : chaque bouton icône a un `aria-label`, le focus clavier reste visible, les animations respectent `prefers-reduced-motion`.
- Textes : phrases simples, verbes d'action sur les boutons (« Ajouter à ma liste »), messages d'erreur qui disent quoi faire.
