import { Router, type NextFunction, type Request, type Response } from 'express';
import { addDays, todayInParis } from '../app/core/format';
import type { Genre } from '../app/core/models';
import { toMovieDetail, toMovieSummary, toPage } from './mappers';
import {
  BadRequestError,
  parseId,
  parseMovieQuery,
  parsePage,
  parseSearchText,
  toDiscoverParams,
} from './params';
import { RERELEASE_AFTER_DAYS } from './releases';
import { TmdbClient, TmdbError } from './tmdb-client';
import type { TmdbMovie, TmdbMovieDetail, TmdbPage } from './tmdb-types';
import { upcomingMovies } from './upcoming';

const HOUR = 3_600_000;

/** Cache navigateur court, cache CDN plus long avec revalidation en arrière-plan. */
const cacheFor = (res: Response, seconds: number) =>
  res.set(
    'Cache-Control',
    `public, max-age=60, s-maxage=${seconds}, stale-while-revalidate=${seconds * 6}`,
  );

type Handler = (req: Request, res: Response) => Promise<unknown>;
const route =
  (handler: Handler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res).catch(next);
  };

export function createApiRouter(tmdb: TmdbClient, region = 'FR'): Router {
  const api = Router();

  api.get(
    '/genres',
    route(async (_req, res) => {
      const data = await tmdb.get<{ genres: Genre[] }>('/genre/movie/list', {}, 24 * HOUR);
      cacheFor(res, 86_400).json(data.genres);
    }),
  );

  api.get(
    '/trending',
    route(async (req, res) => {
      const data = await tmdb.get<TmdbPage<TmdbMovie>>('/trending/movie/week', {
        page: parsePage(req.query),
      });
      cacheFor(res, 3600).json(toPage(data, toMovieSummary));
    }),
  );

  api.get(
    '/movies',
    route(async (req, res) => {
      const query = parseMovieQuery(req.query);
      if (query.list === 'upcoming') {
        cacheFor(res, 1800).json(await upcomingMovies(tmdb, query, region));
        return;
      }
      const data = await tmdb.get<TmdbPage<TmdbMovie>>(
        '/discover/movie',
        toDiscoverParams(query, region),
      );
      const page = toPage(data, toMovieSummary);
      if (query.list === 'now_playing') {
        // La date renvoyée est la première sortie française : ancienne, c'est une ressortie.
        const limit = addDays(todayInParis(), -RERELEASE_AFTER_DAYS);
        page.results = page.results.map((m) => ({
          ...m,
          reRelease: !!m.releaseDate && m.releaseDate < limit,
        }));
      }
      cacheFor(res, 1800).json(page);
    }),
  );

  api.get(
    '/movies/:id',
    route(async (req, res) => {
      const id = parseId(String(req.params['id']));
      const data = await tmdb.get<TmdbMovieDetail>(
        `/movie/${id}`,
        {
          append_to_response: 'credits,videos,release_dates,recommendations,watch/providers',
          include_video_language: 'fr,en,null',
        },
        6 * HOUR,
      );
      cacheFor(res, 21_600).json(toMovieDetail(data, region));
    }),
  );

  api.get(
    '/search',
    route(async (req, res) => {
      const data = await tmdb.get<TmdbPage<TmdbMovie>>('/search/movie', {
        query: parseSearchText(req.query),
        page: parsePage(req.query),
        include_adult: false,
      });
      cacheFor(res, 3600).json(toPage(data, toMovieSummary));
    }),
  );

  api.use((_req: Request, res: Response) => {
    res.status(404).json({ status: 404, message: 'Route API inconnue.' });
  });

  // Gestionnaire d'erreurs : quatre arguments obligatoires pour Express.
  api.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status =
      error instanceof BadRequestError || error instanceof TmdbError ? error.status : 500;
    if (status >= 500) console.error('[api]', error);
    const message = status === 500 ? 'Erreur interne.' : (error as Error).message;
    res.status(status).set('Cache-Control', 'no-store').json({ status, message });
  });

  return api;
}
