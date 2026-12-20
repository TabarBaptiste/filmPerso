import type { TmdbMovie, TmdbMovieDetail, TmdbPage } from '../tmdb-types';

export const tmdbMovie = (overrides: Partial<TmdbMovie> = {}): TmdbMovie => ({
  id: 550,
  title: 'Fight Club',
  original_title: 'Fight Club',
  overview: 'Un employé de bureau insomniaque…',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  release_date: '1999-10-15',
  vote_average: 8.438,
  vote_count: 30000,
  genre_ids: [18, 53],
  ...overrides,
});

export const tmdbPage = (results: TmdbMovie[], page = 1, totalPages = 1): TmdbPage<TmdbMovie> => ({
  page,
  total_pages: totalPages,
  total_results: results.length,
  results,
});

export const tmdbDetail = (overrides: Partial<TmdbMovieDetail> = {}): TmdbMovieDetail => ({
  ...tmdbMovie(),
  tagline: 'Mischief. Mayhem. Soap.',
  runtime: 139,
  genres: [
    { id: 18, name: 'Drame' },
    { id: 53, name: 'Thriller' },
  ],
  status: 'Released',
  original_language: 'en',
  budget: 63_000_000,
  revenue: 100_853_753,
  homepage: '',
  imdb_id: 'tt0137523',
  production_countries: [{ iso_3166_1: 'US', name: 'United States of America' }],
  credits: {
    cast: [
      {
        id: 2,
        name: 'Edward Norton',
        profile_path: '/en.jpg',
        character: 'Le narrateur',
        order: 1,
      },
      { id: 1, name: 'Brad Pitt', profile_path: null, character: 'Tyler Durden', order: 0 },
    ],
    crew: [
      {
        id: 7,
        name: 'David Fincher',
        profile_path: null,
        job: 'Director',
        department: 'Directing',
      },
      {
        id: 7,
        name: 'David Fincher',
        profile_path: null,
        job: 'Director',
        department: 'Directing',
      },
      { id: 8, name: 'Jim Uhls', profile_path: null, job: 'Screenplay', department: 'Writing' },
      { id: 9, name: 'Chuck Palahniuk', profile_path: null, job: 'Novel', department: 'Writing' },
      { id: 10, name: 'Art Linson', profile_path: null, job: 'Producer', department: 'Production' },
    ],
  },
  videos: {
    results: [
      {
        key: 'teaser',
        name: 'Teaser',
        site: 'YouTube',
        type: 'Teaser',
        official: true,
        iso_639_1: 'en',
      },
      {
        key: 'vf',
        name: 'Bande-annonce VF',
        site: 'YouTube',
        type: 'Trailer',
        official: true,
        iso_639_1: 'fr',
      },
      {
        key: 'vimeo',
        name: 'Trailer',
        site: 'Vimeo',
        type: 'Trailer',
        official: true,
        iso_639_1: 'fr',
      },
    ],
  },
  release_dates: {
    results: [
      { iso_3166_1: 'US', release_dates: [{ certification: 'R', type: 3 }] },
      {
        iso_3166_1: 'FR',
        release_dates: [
          { certification: '', type: 3 },
          { certification: '16', type: 3 },
        ],
      },
    ],
  },
  recommendations: tmdbPage([tmdbMovie({ id: 1, title: 'Se7en' })]),
  'watch/providers': {
    results: {
      FR: {
        link: 'https://www.themoviedb.org/movie/550/watch?locale=FR',
        flatrate: [
          { provider_id: 2, provider_name: 'B', logo_path: '/b.png', display_priority: 5 },
          { provider_id: 1, provider_name: 'A', logo_path: '/a.png', display_priority: 1 },
        ],
      },
    },
  },
  ...overrides,
});
