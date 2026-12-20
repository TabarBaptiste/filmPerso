import {
  BadRequestError,
  parseId,
  parseMovieQuery,
  parseSearchText,
  toDiscoverParams,
} from './params';

const now = new Date('2026-12-20T12:00:00Z');

describe('parseMovieQuery', () => {
  it('applique les valeurs par défaut', () => {
    expect(parseMovieQuery({}, now)).toEqual({ list: 'popular', genre: null, year: null, page: 1 });
  });

  it('lit tous les paramètres', () => {
    expect(
      parseMovieQuery({ list: 'top_rated', genre: '28', year: '1999', page: '3' }, now),
    ).toEqual({
      list: 'top_rated',
      genre: 28,
      year: 1999,
      page: 3,
    });
  });

  it.each([
    [{ list: 'inconnue' }],
    [{ page: '0' }],
    [{ page: '501' }],
    [{ year: '1800' }],
    [{ genre: 'abc' }],
  ])('refuse %o', (query) => {
    expect(() => parseMovieQuery(query, now)).toThrow(BadRequestError);
  });
});

describe('parseSearchText et parseId', () => {
  it('nettoie la recherche et refuse le vide', () => {
    expect(parseSearchText({ q: '  dune ' })).toBe('dune');
    expect(() => parseSearchText({ q: '  ' })).toThrow(BadRequestError);
    expect(() => parseSearchText({ q: 'x'.repeat(101) })).toThrow(BadRequestError);
  });

  it('refuse un identifiant invalide', () => {
    expect(parseId('550')).toBe(550);
    expect(() => parseId('-1')).toThrow(BadRequestError);
    expect(() => parseId('abc')).toThrow(BadRequestError);
  });
});

describe('toDiscoverParams', () => {
  it('trie les films populaires et filtre par année', () => {
    const params = toDiscoverParams({ list: 'popular', genre: 18, year: 2024, page: 2 }, 'FR', now);
    expect(params).toMatchObject({
      sort_by: 'popularity.desc',
      with_genres: 18,
      primary_release_year: 2024,
      page: 2,
    });
  });

  it('borne les films à venir dans le futur proche, en salle en France', () => {
    const params = toDiscoverParams(
      { list: 'upcoming', genre: null, year: null, page: 1 },
      'FR',
      now,
    );
    expect(params).toMatchObject({
      region: 'FR',
      'release_date.gte': '2026-12-21',
      'release_date.lte': '2027-06-18',
    });
  });

  it('exige un minimum de votes pour les mieux notés', () => {
    const params = toDiscoverParams(
      { list: 'top_rated', genre: null, year: null, page: 1 },
      'FR',
      now,
    );
    expect(params['vote_count.gte']).toBe(3000);
  });
});
