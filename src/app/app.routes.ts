import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Bobine · Films à voir, à l’affiche et à venir',
    loadComponent: () => import('./pages/home/home-page'),
  },
  {
    path: 'films',
    title: 'Films · Bobine',
    loadComponent: () => import('./pages/catalogue/catalogue-page'),
  },
  {
    path: 'film/:id',
    loadComponent: () => import('./pages/movie/movie-page'),
  },
  {
    path: 'recherche',
    title: 'Recherche · Bobine',
    loadComponent: () => import('./pages/search/search-page'),
  },
  {
    path: 'ma-liste',
    title: 'Ma liste · Bobine',
    loadComponent: () => import('./pages/watchlist/watchlist-page'),
  },
  {
    path: 'mentions-legales',
    title: 'Mentions et confidentialité · Bobine',
    loadComponent: () => import('./pages/legal/legal-page'),
  },
  // Anciennes adresses de MovieLDV
  { path: 'list', redirectTo: 'films' },
  { path: 'avenir', redirectTo: '/films?liste=a-venir' },
  { path: 'genre', redirectTo: 'films' },
  { path: 'annee', redirectTo: 'films' },
  { path: 'favoris', redirectTo: 'ma-liste' },
  { path: 'details/:id', redirectTo: 'film/:id' },
  { path: 'movie/:id', redirectTo: 'film/:id' },
  {
    path: '**',
    title: 'Page introuvable · Bobine',
    loadComponent: () => import('./pages/not-found/not-found-page'),
  },
];
