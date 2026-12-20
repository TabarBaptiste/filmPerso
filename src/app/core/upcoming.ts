import { todayInParis } from './format';
import type { MovieList, MovieSummary } from './models';

/** Les réponses peuvent venir d'un cache : on retire les films sortis depuis. */
export function stillToCome(
  list: MovieList,
  movies: MovieSummary[],
  today = todayInParis(),
): MovieSummary[] {
  if (list !== 'upcoming') return movies;
  return movies.filter((m) => m.releaseDate !== null && m.releaseDate > today);
}
