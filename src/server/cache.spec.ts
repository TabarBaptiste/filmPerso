import { TtlCache } from './cache';

describe('TtlCache', () => {
  it('expire les entrées après leur durée de vie', () => {
    let time = 0;
    const cache = new TtlCache<string>(10, () => time);
    cache.set('a', 'A', 100);
    expect(cache.get('a')).toBe('A');
    time = 100;
    expect(cache.get('a')).toBeUndefined();
  });

  it('évince la plus ancienne entrée au-delà de la taille maximale', () => {
    const cache = new TtlCache<number>(2);
    cache.set('a', 1, 1000);
    cache.set('b', 2, 1000);
    cache.get('a'); // « a » devient la plus récente
    cache.set('c', 3, 1000);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe(1);
    expect(cache.size).toBe(2);
  });
});
