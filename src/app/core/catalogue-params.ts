import type { MovieList, MovieQuery } from './models';

/** Année du premier film référencé. */
export const FIRST_FILM_YEAR = 1874;

/** Correspondance entre les listes et leur nom dans l'URL. */
export const LIST_SLUGS: Record<MovieList, string> = {
  popular: 'populaires',
  now_playing: 'a-l-affiche',
  upcoming: 'a-venir',
  top_rated: 'mieux-notes',
};

export const LIST_LABELS: Record<MovieList, string> = {
  popular: 'Populaires',
  now_playing: 'À l’affiche',
  upcoming: 'À venir',
  top_rated: 'Les mieux notés',
};

/** Les listes liées aux sorties en salle ne se filtrent pas par année. */
export const LISTS_WITH_YEAR: readonly MovieList[] = ['popular', 'top_rated'];

const SLUG_TO_LIST = Object.fromEntries(
  Object.entries(LIST_SLUGS).map(([list, slug]) => [slug, list]),
) as Record<string, MovieList>;

const toInt = (value: string | undefined, min: number, max: number): number | null => {
  if (!value) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

export interface CatalogueParams {
  liste?: string;
  genre?: string;
  annee?: string;
  page?: string;
}

/** Lit les paramètres d'URL du catalogue en ignorant les valeurs invalides. */
export function parseCatalogueParams(
  params: CatalogueParams,
  now = new Date(),
): Required<MovieQuery> {
  const list = (params.liste && SLUG_TO_LIST[params.liste]) || 'popular';
  const year = LISTS_WITH_YEAR.includes(list)
    ? toInt(params.annee, FIRST_FILM_YEAR, now.getFullYear() + 5)
    : null;
  return {
    list,
    genre: toInt(params.genre, 1, 1_000_000),
    year,
    page: toInt(params.page, 1, 500) ?? 1,
  };
}

/**
 * Explique les paramètres d'URL écartés, pour ne jamais ignorer un filtre en silence.
 * `query` est le résultat de `parseCatalogueParams` sur les mêmes paramètres.
 */
export function ignoredParams(params: CatalogueParams, query: Required<MovieQuery>): string[] {
  const messages: string[] = [];
  if (params.liste && !SLUG_TO_LIST[params.liste]) messages.push('Liste inconnue ignorée.');
  if (params.genre && !query.genre) messages.push('Genre inconnu ignoré.');
  if (params.annee && !query.year) {
    messages.push(
      LISTS_WITH_YEAR.includes(query.list)
        ? 'Année invalide ignorée.'
        : 'L’année ne s’applique pas à cette liste, elle a été retirée.',
    );
  }
  if (params.page && Number(params.page) !== query.page) {
    messages.push('Cette page n’existe pas.');
  }
  return messages;
}

/** Paramètres d'URL pour une requête ; les valeurs par défaut sont omises. */
export function toCatalogueParams(query: MovieQuery): Record<string, string | null> {
  return {
    liste: query.list === 'popular' ? null : LIST_SLUGS[query.list],
    genre: query.genre ? String(query.genre) : null,
    annee: query.year ? String(query.year) : null,
    page: query.page && query.page > 1 ? String(query.page) : null,
  };
}
