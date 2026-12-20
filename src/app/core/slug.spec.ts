import { movieIdFromParam, moviePath } from './slug';

describe('adresse des fiches', () => {
  it('ajoute un titre lisible', () => {
    expect(moviePath(194, 'Le Fabuleux Destin d’Amélie Poulain')).toBe(
      '/film/194-le-fabuleux-destin-d-amelie-poulain',
    );
    expect(moviePath(12, '기생충')).toBe('/film/12');
  });

  it('lit l’identifiant avec ou sans titre', () => {
    expect(movieIdFromParam('550')).toBe(550);
    expect(movieIdFromParam('550-fight-club')).toBe(550);
    expect(movieIdFromParam('550abc')).toBeUndefined();
    expect(movieIdFromParam('0')).toBeUndefined();
  });
});
