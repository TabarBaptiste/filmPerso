import { ignoredParams, parseCatalogueParams, toCatalogueParams } from './catalogue-params';

const now = new Date('2026-12-20T12:00:00Z');

describe('paramètres du catalogue', () => {
  it('lit une URL complète', () => {
    expect(
      parseCatalogueParams({ liste: 'mieux-notes', genre: '18', annee: '1994', page: '2' }, now),
    ).toEqual({
      list: 'top_rated',
      genre: 18,
      year: 1994,
      page: 2,
    });
  });

  it('ignore les valeurs invalides au lieu de casser la page', () => {
    expect(
      parseCatalogueParams({ liste: 'xyz', genre: 'abc', annee: '12', page: '-4' }, now),
    ).toEqual({
      list: 'popular',
      genre: null,
      year: null,
      page: 1,
    });
  });

  it('ignore l’année pour les sorties en salle', () => {
    expect(parseCatalogueParams({ liste: 'a-venir', annee: '2020' }, now).year).toBeNull();
  });

  it('omet les valeurs par défaut dans l’URL', () => {
    expect(toCatalogueParams({ list: 'popular', page: 1 })).toEqual({
      liste: null,
      genre: null,
      annee: null,
      page: null,
    });
    expect(toCatalogueParams({ list: 'upcoming', genre: 28, page: 3 })).toEqual({
      liste: 'a-venir',
      genre: '28',
      annee: null,
      page: '3',
    });
  });
});

describe('ignoredParams', () => {
  const explain = (params: Parameters<typeof parseCatalogueParams>[0]) =>
    ignoredParams(params, parseCatalogueParams(params));

  it('ne signale rien pour des paramètres valides', () => {
    expect(explain({ liste: 'populaires', annee: '1999', page: '2' })).toEqual([]);
  });

  it('signale chaque filtre écarté', () => {
    expect(explain({ liste: 'x', genre: 'abc', annee: '9999', page: '999' })).toHaveLength(4);
    expect(explain({ liste: 'a-venir', annee: '2000' })[0]).toContain('ne s’applique pas');
  });
});
