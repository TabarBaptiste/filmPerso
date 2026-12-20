/**
 * Types partagés entre le serveur (API /api/*) et l'application Angular.
 * Le serveur convertit les réponses TMDB vers ces formes : le front ne dépend
 * jamais directement du format TMDB.
 */

export interface Page<T> {
  page: number;
  totalPages: number;
  totalResults: number;
  results: T[];
}

export interface MovieSummary {
  id: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  /** Date ISO (AAAA-MM-JJ) ou null si inconnue. */
  releaseDate: string | null;
  year: number | null;
  /** Note moyenne sur 10, null s'il y a trop peu de votes. */
  rating: number | null;
  voteCount: number;
  genreIds: number[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface Person {
  id: number;
  name: string;
  profilePath: string | null;
}

export interface CastMember extends Person {
  character: string;
}

export interface Video {
  key: string;
  name: string;
  site: 'YouTube' | 'Vimeo' | string;
  type: string;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoPath: string | null;
}

export interface WatchProviders {
  link: string | null;
  flatrate: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}

export interface MovieDetail extends MovieSummary {
  tagline: string | null;
  runtime: number | null;
  genres: Genre[];
  status: string;
  originalLanguage: string;
  budget: number | null;
  revenue: number | null;
  certification: string | null;
  countries: string[];
  homepage: string | null;
  imdbId: string | null;
  directors: Person[];
  writers: Person[];
  cast: CastMember[];
  trailer: Video | null;
  providers: WatchProviders;
  recommendations: MovieSummary[];
}

/** Listes proposées par le catalogue. */
export const MOVIE_LISTS = ['popular', 'now_playing', 'upcoming', 'top_rated'] as const;
export type MovieList = (typeof MOVIE_LISTS)[number];

export interface MovieQuery {
  list: MovieList;
  genre?: number | null;
  year?: number | null;
  page?: number;
}

export interface ApiError {
  status: number;
  message: string;
}
