import { todayInParis } from '../app/core/format';
import type { MovieQuery, MovieSummary, Page } from '../app/core/models';
import { toMovieSummary } from './mappers';
import { toDiscoverParams } from './params';
import { nextRelease, theatricalDates } from './releases';
import type { TmdbClient } from './tmdb-client';
import type { TmdbMovie, TmdbPage, TmdbReleaseDates } from './tmdb-types';

const HOUR = 3_600_000;
const PAGE_SIZE = 20;
/** Nombre de pages TMDB examinées : les cent films les plus attendus. */
const SOURCE_PAGES = 5;

/**
 * « À venir » : TMDB ne sait pas trier par date de sortie française. On prend les
 * films les plus attendus, on lit leurs dates en France, puis on trie ici.
 */
export async function upcomingMovies(
  tmdb: TmdbClient,
  query: Required<MovieQuery>,
  region: string,
): Promise<Page<MovieSummary>> {
  const fetchPage = (page: number) =>
    tmdb.get<TmdbPage<TmdbMovie>>(
      '/discover/movie',
      toDiscoverParams({ ...query, page }, region),
      HOUR,
    );
  const first = await fetchPage(1);
  const others = await Promise.all(
    Array.from({ length: Math.max(0, Math.min(first.total_pages, SOURCE_PAGES) - 1) }, (_, i) =>
      fetchPage(i + 2),
    ),
  );
  const candidates = [
    ...new Map([first, ...others].flatMap((p) => p.results).map((m) => [m.id, m])).values(),
  ];

  const today = todayInParis();
  const dated: MovieSummary[] = [];
  // Par paquets, pour rester sous la limite de débit de TMDB.
  for (let i = 0; i < candidates.length; i += 10) {
    const batch = candidates.slice(i, i + 10).map(async (movie) => {
      const dates = await tmdb.get<TmdbReleaseDates>(
        `/movie/${movie.id}/release_dates`,
        {},
        6 * HOUR,
      );
      const next = nextRelease(theatricalDates(dates, region), today);
      if (next) {
        dated.push({
          ...toMovieSummary(movie),
          releaseDate: next.date,
          reRelease: next.reRelease,
          rating: null,
        });
      }
    });
    // Un film dont les dates sont illisibles est simplement écarté.
    await Promise.allSettled(batch);
  }
  dated.sort((a, b) => a.releaseDate!.localeCompare(b.releaseDate!) || a.id - b.id);

  return {
    page: query.page,
    totalPages: Math.ceil(dated.length / PAGE_SIZE),
    totalResults: dated.length,
    results: dated.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE),
  };
}
