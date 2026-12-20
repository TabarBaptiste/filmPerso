import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  LIST_LABELS,
  LIST_SLUGS,
  LISTS_WITH_YEAR,
  ignoredParams,
  parseCatalogueParams,
  toCatalogueParams,
} from '../../core/catalogue-params';
import { FIRST_FILM_YEAR } from '../../core/catalogue-params';
import { plural } from '../../core/format';
import { GenreStore } from '../../core/genre.store';
import { MOVIE_LISTS, type MovieList, type MovieQuery } from '../../core/models';
import { moviesResource } from '../../core/movies-api';
import { stillToCome } from '../../core/upcoming';
import type { CardDetail } from '../../shared/movie-card';
import { FeaturedHero } from '../../shared/featured-hero';
import { MovieGrid } from '../../shared/movie-grid';
import { Pagination } from '../../shared/pagination';
import { StateMessage } from '../../shared/state-message';

/**
 * Catalogue filtrable. Tout l'état vit dans l'URL (?liste=&genre=&annee=&page=)
 * et arrive dans le composant par les inputs grâce à withComponentInputBinding.
 */
@Component({
  selector: 'app-catalogue-page',
  imports: [RouterLink, FeaturedHero, MovieGrid, Pagination, StateMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalogue-page.html',
  styleUrl: './catalogue-page.css',
})
export default class CataloguePage {
  private readonly router = inject(Router);
  protected readonly genreStore = inject(GenreStore);

  readonly liste = input<string>();
  readonly genre = input<string>();
  readonly annee = input<string>();
  readonly page = input<string>();

  protected readonly lists = MOVIE_LISTS.map((list) => ({
    list,
    label: LIST_LABELS[list],
    slug: list === 'popular' ? null : LIST_SLUGS[list],
    hasYear: LISTS_WITH_YEAR.includes(list as MovieList),
  }));
  protected readonly minYear = FIRST_FILM_YEAR;
  protected readonly maxYear = new Date().getFullYear() + 5;

  protected readonly query = computed(() =>
    parseCatalogueParams({
      liste: this.liste(),
      genre: this.genre(),
      annee: this.annee(),
      page: this.page(),
    }),
  );
  /** Sans aucun choix dans l'adresse, les films populaires de la semaine ouvrent la page. */
  protected readonly overview = computed(
    () => !this.liste() && !this.genre() && !this.annee() && !this.page(),
  );
  protected readonly yearEnabled = computed(() => LISTS_WITH_YEAR.includes(this.query().list));
  /** Erreur de saisie, effacée dès que la requête change. */
  protected readonly yearError = linkedSignal({ source: this.query, computation: () => '' });
  private readonly ignored = signal({ key: '', text: '' });
  /** Explication affichée tant qu'on reste sur l'adresse corrigée. */
  protected readonly notice = computed(() => {
    const { key, text } = this.ignored();
    return key === JSON.stringify(this.query()) ? text : '';
  });
  protected readonly resource = moviesResource(() => this.query());
  protected readonly result = computed(() =>
    this.resource.hasValue() ? this.resource.value() : null,
  );

  protected readonly movies = computed(() =>
    stillToCome(this.query().list, this.result()?.results ?? []),
  );
  protected readonly cardDetail = computed((): CardDetail => {
    const { list } = this.query();
    if (list === 'upcoming') return 'date';
    return list === 'top_rated' ? 'votes' : 'year';
  });

  protected readonly heading = computed(() => {
    const q = this.query();
    const genre = q.genre ? this.genreStore.name(q.genre) : null;
    return [LIST_LABELS[q.list], genre, q.year ? `de ${q.year}` : null].filter(Boolean).join(' · ');
  });

  protected readonly summary = computed(() => {
    const r = this.result();
    if (!r) return '';
    // TMDB ne laisse consulter que 500 pages de 20 films.
    return r.totalResults > 10_000 ? 'plus de 10 000 films' : plural(r.totalResults, 'film');
  });

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    // L'adresse doit refléter ce qui est réellement affiché.
    effect(() => {
      const raw = {
        liste: this.liste(),
        genre: this.genre(),
        annee: this.annee(),
        page: this.page(),
      };
      const query = { ...this.query() };
      const messages = ignoredParams(raw, query);

      const genres = this.genreStore.genres();
      if (query.genre && genres.length && !genres.some((g) => g.id === query.genre)) {
        query.genre = null;
        messages.push('Genre inconnu ignoré.');
      }
      const totalPages = this.result()?.totalPages;
      if (totalPages !== undefined && query.page > Math.max(1, totalPages)) {
        query.page = Math.max(1, totalPages);
        messages.push('Cette page n’existe pas.');
      }
      if (!messages.length) return;

      this.ignored.set({ key: JSON.stringify(query), text: messages.join(' ') });
      void this.router.navigate([], { queryParams: toCatalogueParams(query), replaceUrl: true });
    });
  }

  protected update(change: Partial<MovieQuery>): void {
    // Tout changement de filtre ramène à la première page.
    const next = { ...this.query(), page: 1, ...change };
    void this.router.navigate([], { queryParams: toCatalogueParams(next) });
  }

  protected setGenre(value: string): void {
    this.update({ genre: value ? Number(value) : null });
  }

  /** Appelé à la sortie du champ et à l'appui sur Entrée. */
  protected setYear(field: HTMLInputElement): void {
    const value = field.value.trim();
    const year = Number(value);
    const valid =
      !field.validity.badInput &&
      (!value || (Number.isInteger(year) && year >= this.minYear && year <= this.maxYear));
    if (!valid) {
      this.yearError.set(`Saisissez une année entre ${this.minYear} et ${this.maxYear}.`);
      return;
    }
    this.yearError.set('');
    this.update({ year: value ? year : null });
  }

  /** Retire le genre et l'année, en restant sur la liste affichée. */
  protected reset(): void {
    this.update({ genre: null, year: null });
  }
}
