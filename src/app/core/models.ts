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
  /** Vrai quand la séance annoncée est la ressortie d'un film déjà sorti en France. */
  reRelease?: boolean;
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
  /** Code de langue (« fr », « en »), null si TMDB ne le précise pas. */
  language: string | null;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoPath: string | null;
}

export interface WatchProviders {
  link: string | null;
  flatrate: WatchProvider[];
  /** Offres gratuites, avec ou sans publicité. */
  free: WatchProvider[];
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
  /** Première sortie en salle en France, null si TMDB n'en connaît pas. */
  franceReleaseDate: string | null;
  /** Ressortie en salle en cours ou annoncée. */
  reReleaseDate: string | null;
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
