/** Sous-ensemble des réponses brutes de l'API TMDB v3 utilisées par le serveur. */

export interface TmdbPage<T> {
  page: number;
  total_pages: number;
  total_results: number;
  results: T[];
}

export interface TmdbMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
}

export interface TmdbReleaseDates {
  results: {
    iso_3166_1: string;
    release_dates: { certification: string; type: number; release_date?: string }[];
  }[];
}

export interface TmdbPerson {
  id: number;
  name: string;
  profile_path: string | null;
}

export interface TmdbMovieDetail extends TmdbMovie {
  tagline: string | null;
  runtime: number | null;
  genres: { id: number; name: string }[];
  status: string;
  original_language: string;
  budget: number;
  revenue: number;
  homepage: string | null;
  imdb_id: string | null;
  production_countries: { iso_3166_1: string; name: string }[];
  credits?: {
    cast: (TmdbPerson & { character: string; order: number })[];
    crew: (TmdbPerson & { job: string; department: string })[];
  };
  videos?: {
    results: {
      key: string;
      name: string;
      site: string;
      type: string;
      official: boolean;
      iso_639_1: string;
    }[];
  };
  release_dates?: TmdbReleaseDates;
  recommendations?: TmdbPage<TmdbMovie>;
  'watch/providers'?: {
    results: Record<
      string,
      {
        link?: string;
        flatrate?: TmdbProvider[];
        free?: TmdbProvider[];
        ads?: TmdbProvider[];
        rent?: TmdbProvider[];
        buy?: TmdbProvider[];
      }
    >;
  };
}

export interface TmdbProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority: number;
}
