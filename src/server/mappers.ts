import type {
  CastMember,
  MovieDetail,
  MovieSummary,
  Page,
  Person,
  Video,
  WatchProvider,
} from '../app/core/models';
import { todayInParis } from '../app/core/format';
import { currentReRelease, theatricalDates } from './releases';
import type { TmdbMovie, TmdbMovieDetail, TmdbPage, TmdbProvider } from './tmdb-types';

/** En dessous de ce nombre de votes, la moyenne TMDB n'est pas significative. */
export const MIN_VOTES_FOR_RATING = 20;

/** TMDB plafonne la pagination à 500 pages. */
export const TMDB_MAX_PAGE = 500;

/** Espaces doublés et tirets simples fréquents dans les textes TMDB. */
const tidyText = (text: string): string => text.replace(/[ \t]{2,}/g, ' ').replace(/ - /g, ' – ');

const emptyToNull = (value: string | null | undefined): string | null =>
  value && value.trim() ? value : null;

export function toMovieSummary(movie: TmdbMovie): MovieSummary {
  const releaseDate = emptyToNull(movie.release_date);
  return {
    id: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    overview: tidyText(movie.overview ?? ''),
    posterPath: emptyToNull(movie.poster_path),
    backdropPath: emptyToNull(movie.backdrop_path),
    releaseDate,
    year: releaseDate ? Number(releaseDate.slice(0, 4)) : null,
    // Pas de note avant la sortie, ni avec trop peu de votes.
    rating:
      movie.vote_count >= MIN_VOTES_FOR_RATING && !(releaseDate && releaseDate > todayInParis())
        ? Math.round(movie.vote_average * 10) / 10
        : null,
    voteCount: movie.vote_count,
    genreIds: movie.genre_ids ?? [],
  };
}

export function toPage<T>(page: TmdbPage<TmdbMovie>, map: (m: TmdbMovie) => T): Page<T> {
  return {
    page: page.page,
    totalPages: Math.min(page.total_pages, TMDB_MAX_PAGE),
    totalResults: page.total_results,
    results: page.results.map(map),
  };
}

const toPerson = (p: { id: number; name: string; profile_path: string | null }): Person => ({
  id: p.id,
  name: p.name,
  profilePath: emptyToNull(p.profile_path),
});

const toProvider = (p: TmdbProvider): WatchProvider => ({
  id: p.provider_id,
  name: p.provider_name,
  logoPath: emptyToNull(p.logo_path),
});

const byPriority = (a: TmdbProvider, b: TmdbProvider) => a.display_priority - b.display_priority;

function uniqueById<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>();
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
}

/** Choisit la meilleure bande-annonce : officielle, en français si possible, sur YouTube. */
export function pickTrailer(
  videos: NonNullable<TmdbMovieDetail['videos']>['results'],
): Video | null {
  const candidates = videos.filter(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'),
  );
  // Le français passe avant tout, puis une vraie bande-annonce, puis une vidéo officielle.
  const score = (v: (typeof candidates)[number]) =>
    (v.iso_639_1 === 'fr' ? 4 : 0) + (v.type === 'Trailer' ? 2 : 0) + (v.official ? 1 : 0);
  const best = [...candidates].sort((a, b) => score(b) - score(a))[0];
  return best
    ? {
        key: best.key,
        name: best.name,
        site: best.site,
        type: best.type,
        language: emptyToNull(best.iso_639_1),
      }
    : null;
}

export function pickCertification(
  releaseDates: TmdbMovieDetail['release_dates'],
  region: string,
): string | null {
  const country = releaseDates?.results.find((r) => r.iso_3166_1 === region);
  const cert = country?.release_dates.map((d) => d.certification).find((c) => c && c.trim());
  return cert ?? null;
}

export function toMovieDetail(movie: TmdbMovieDetail, region = 'FR'): MovieDetail {
  const crew = movie.credits?.crew ?? [];
  const providers = movie['watch/providers']?.results?.[region];

  const today = todayInParis();
  const frenchDates = theatricalDates(movie.release_dates, region);
  const franceReleaseDate = frenchDates[0] ?? null;
  const summary = toMovieSummary({ ...movie, genre_ids: movie.genres.map((g) => g.id) });

  return {
    ...summary,
    rating: franceReleaseDate && franceReleaseDate > today ? null : summary.rating,
    franceReleaseDate,
    reReleaseDate: currentReRelease(frenchDates, today),
    tagline: emptyToNull(movie.tagline),
    runtime: movie.runtime || null,
    genres: movie.genres,
    status: movie.status,
    originalLanguage: movie.original_language,
    budget: movie.budget || null,
    revenue: movie.revenue || null,
    certification: pickCertification(movie.release_dates, region),
    countries: movie.production_countries.map((c) => c.iso_3166_1),
    homepage: emptyToNull(movie.homepage),
    imdbId: emptyToNull(movie.imdb_id),
    directors: uniqueById(crew.filter((c) => c.job === 'Director').map(toPerson)),
    writers: uniqueById(
      crew
        .filter(
          (c) => c.department === 'Writing' && ['Screenplay', 'Writer', 'Novel'].includes(c.job),
        )
        .map(toPerson),
    ).slice(0, 4),
    cast: (movie.credits?.cast ?? [])
      .sort((a, b) => a.order - b.order)
      .slice(0, 18)
      .map((c): CastMember => ({ ...toPerson(c), character: c.character })),
    trailer: pickTrailer(movie.videos?.results ?? []),
    providers: {
      link: providers?.link ?? null,
      flatrate: (providers?.flatrate ?? []).sort(byPriority).map(toProvider),
      free: uniqueById(
        [...(providers?.free ?? []), ...(providers?.ads ?? [])].sort(byPriority).map(toProvider),
      ),
      rent: (providers?.rent ?? []).sort(byPriority).map(toProvider),
      buy: (providers?.buy ?? []).sort(byPriority).map(toProvider),
    },
    recommendations: (movie.recommendations?.results ?? []).slice(0, 12).map(toMovieSummary),
  };
}
