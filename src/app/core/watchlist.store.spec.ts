import { TestBed } from '@angular/core/testing';
import { WATCHLIST_STORAGE_KEY, WatchlistStore } from './watchlist.store';

const dune = { id: 438631, title: 'Dune', posterPath: '/dune.jpg', year: 2021, rating: 7.8 };
const alien = { id: 348, title: 'Alien', posterPath: null, year: 1979, rating: 8.2 };

describe('WatchlistStore', () => {
  beforeEach(() => localStorage.clear());

  const create = () => TestBed.inject(WatchlistStore);

  it('ajoute un film une seule fois et l’enregistre', () => {
    const store = create();
    store.add(dune);
    store.add(dune);
    expect(store.count()).toBe(1);
    expect(store.has(dune.id)).toBe(true);
    expect(JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY)!)[0].title).toBe('Dune');
  });

  it('retire puis restaure un film à sa place', () => {
    const store = create();
    store.add(dune);
    store.add(alien); // la liste est [alien, dune]
    const removed = store.remove(alien.id)!;
    expect(store.items().map((i) => i.id)).toEqual([dune.id]);
    store.restore(removed.item, removed.index);
    expect(store.items().map((i) => i.id)).toEqual([alien.id, dune.id]);
  });

  it('compte les films à voir séparément des films vus', () => {
    const store = create();
    store.add(dune);
    store.add(alien);
    store.setSeen(dune.id, true);
    expect(store.toWatchCount()).toBe(1);
  });

  it('relit la liste au démarrage et ignore les données corrompues', () => {
    localStorage.setItem(
      WATCHLIST_STORAGE_KEY,
      JSON.stringify([{ id: 1, title: 'OK' }, { nope: true }]),
    );
    expect(
      create()
        .items()
        .map((i) => i.title),
    ).toEqual(['OK']);

    TestBed.resetTestingModule();
    localStorage.setItem(WATCHLIST_STORAGE_KEY, '{pas du json');
    expect(create().count()).toBe(0);
  });

  it('réimporte une sauvegarde sans doublon et refuse un fichier étranger', () => {
    const store = TestBed.inject(WatchlistStore);
    const movie = { id: 1, title: 'Alien', posterPath: null, year: 1979, rating: 8.2 };
    store.add(movie);
    const backup = store.export();

    expect(store.import(backup)).toBe(0);
    store.remove(1);
    expect(store.import(backup)).toBe(1);
    expect(store.has(1)).toBe(true);
    expect(store.import('pas du JSON')).toBeNull();
    expect(store.import('[{"nom":"x"}]')).toBeNull();
  });
});
