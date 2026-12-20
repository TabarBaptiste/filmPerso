import { RenderMode, type ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // La liste vit dans le navigateur (localStorage) : inutile de la rendre côté serveur.
  { path: 'ma-liste', renderMode: RenderMode.Client },
  // Les données TMDB changent souvent : rendu à la demande, mis en cache par le CDN.
  { path: '**', renderMode: RenderMode.Server },
];
