import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { MovieSummary } from '../core/models';
import { WatchlistStore } from '../core/watchlist.store';
import { MovieCard } from './movie-card';

const movie: MovieSummary = {
  id: 693134,
  title: 'Dune : Deuxième partie',
  originalTitle: 'Dune: Part Two',
  overview: '',
  posterPath: null,
  backdropPath: null,
  releaseDate: '2024-02-28',
  year: 2024,
  rating: 8.1,
  voteCount: 6000,
  genreIds: [878],
};

describe('MovieCard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function render(show: 'year' | 'date' = 'year') {
    const fixture = TestBed.createComponent(MovieCard);
    fixture.componentRef.setInput('movie', movie);
    fixture.componentRef.setInput('show', show);
    await fixture.whenStable();
    return fixture;
  }

  it('affiche le titre, l’année, la note et un lien vers la fiche', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    expect(el.querySelector('.card__title')?.textContent).toContain('Dune : Deuxième partie');
    expect(el.querySelector('.card__meta')?.textContent?.trim()).toBe('2024 · ★ 8,1');
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/film/693134');
  });

  it('affiche la date complète pour les films à venir', async () => {
    const el: HTMLElement = (await render('date')).nativeElement;
    expect(el.querySelector('.card__meta')?.textContent).toContain('28 février 2024');
  });

  it('compose le titre quand l’affiche manque', async () => {
    const el: HTMLElement = (await render()).nativeElement;
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('.fallback')?.textContent).toContain('Dune');
  });

  it('ajoute et retire le film de ma liste', async () => {
    const fixture = await render();
    const store = TestBed.inject(WatchlistStore);
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.card__action button');

    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    await fixture.whenStable();
    expect(store.has(movie.id)).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toContain('Retirer de ma liste');

    button.click();
    await fixture.whenStable();
    expect(store.has(movie.id)).toBe(false);
  });
});
