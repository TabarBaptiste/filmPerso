import { httpResource } from '@angular/common/http';
import type { Genre, MovieDetail, MovieQuery, MovieSummary, Page } from './models';

/*
 * Ressources HTTP basées sur les signals. Chaque fonction doit être appelée
 * dans un contexte d'injection (initialiseur de champ d'un composant).
 * Quand la fonction de requête renvoie `undefined`, aucun appel n'est fait.
 */

export const moviesResource = (query: () => MovieQuery | undefined) =>
  httpResource<Page<MovieSummary>>(() => {
    const q = query();
    if (!q) return undefined;
    return {
      url: '/api/movies',
      params: {
        list: q.list,
        ...(q.genre ? { genre: q.genre } : {}),
        ...(q.year ? { year: q.year } : {}),
        page: q.page ?? 1,
      },
    };
  });

export const trendingResource = () => httpResource<Page<MovieSummary>>(() => '/api/trending');

export const searchResource = (text: () => string, page: () => number = () => 1) =>
  httpResource<Page<MovieSummary>>(() => {
    const q = text().trim();
    return q ? { url: '/api/search', params: { q, page: page() } } : undefined;
  });

export const movieResource = (id: () => number | undefined) =>
  httpResource<MovieDetail>(() => {
    const value = id();
    return value ? `/api/movies/${value}` : undefined;
  });

export const genresResource = () =>
  httpResource<Genre[]>(() => '/api/genres', { defaultValue: [] });
