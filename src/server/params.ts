import { MOVIE_LISTS, type MovieList, type MovieQuery } from '../app/core/models';
import { TMDB_MAX_PAGE } from './mappers';
import type { QueryParams } from './tmdb-client';

export class BadRequestError extends Error {
  readonly status = 400;
}

type RawQuery = Record<string, unknown>;

const first = (value: unknown): string | undefined =>
  Array.isArray(value) ? first(value[0]) : typeof value === 'string' ? value : undefined;

function parseInteger(value: unknown, name: string, min: number, max: number): number | undefined {
  const raw = first(value);
  if (raw === undefined || raw === '') return undefined;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new BadRequestError(
      `Le paramètre « ${name} » doit être un entier entre ${min} et ${max}.`,
    );
  }
  return n;
}

export const FIRST_FILM_YEAR = 1874;

export function parseMovieQuery(query: RawQuery, now = new Date()): Required<MovieQuery> {
  const list = (first(query['list']) ?? 'popular') as MovieList;
  if (!MOVIE_LISTS.includes(list)) {
    throw new BadRequestError(`Liste inconnue : ${list}.`);
  }
  return {
    list,
    genre: parseInteger(query['genre'], 'genre', 1, 1_000_000) ?? null,
    year: parseInteger(query['year'], 'year', FIRST_FILM_YEAR, now.getFullYear() + 5) ?? null,
    page: parseInteger(query['page'], 'page', 1, TMDB_MAX_PAGE) ?? 1,
  };
}

export function parsePage(query: RawQuery): number {
  return parseInteger(query['page'], 'page', 1, TMDB_MAX_PAGE) ?? 1;
}

export function parseSearchText(query: RawQuery): string {
  const q = (first(query['q']) ?? '').trim();
  if (!q) throw new BadRequestError('Le paramètre « q » est requis.');
  if (q.length > 100) throw new BadRequestError('La recherche est limitée à 100 caractères.');
  return q;
}

export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new BadRequestError('Identifiant de film invalide.');
  return id;
}

const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 86_400_000);

/**
 * Traduit une requête du catalogue en paramètres de `/discover/movie`.
 * Toutes les listes passent par discover pour pouvoir combiner genre et année.
 */
export function toDiscoverParams(
  query: Required<MovieQuery>,
  region: string,
  now = new Date(),
): QueryParams {
  const params: QueryParams = {
    page: query.page,
    with_genres: query.genre ?? undefined,
    include_adult: false,
    include_video: false,
  };

  switch (query.list) {
    case 'popular':
      return {
        ...params,
        sort_by: 'popularity.desc',
        primary_release_year: query.year ?? undefined,
      };
    case 'top_rated':
      return {
        ...params,
        sort_by: 'vote_average.desc',
        // Seuil élevé : une moyenne sur quelques centaines de votes ne vaut pas un classement.
        'vote_count.gte': query.year ? 500 : 3000,
        'primary_release_date.lte': isoDate(now),
        primary_release_year: query.year ?? undefined,
      };
    case 'now_playing':
      return {
        ...params,
        sort_by: 'popularity.desc',
        region,
        with_release_type: '2|3',
        'release_date.gte': isoDate(addDays(now, -42)),
        'release_date.lte': isoDate(now),
      };
    case 'upcoming':
      return {
        ...params,
        sort_by: 'popularity.desc',
        region,
        with_release_type: '2|3',
        'release_date.gte': isoDate(addDays(now, 1)),
        'release_date.lte': isoDate(addDays(now, 180)),
      };
  }
}
