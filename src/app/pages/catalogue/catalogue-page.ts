import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  LIST_LABELS,
  LIST_SLUGS,
  LISTS_WITH_YEAR,
  parseCatalogueParams,
  toCatalogueParams,
} from '../../core/catalogue-params';
import { plural } from '../../core/format';
import { GenreStore } from '../../core/genre.store';
import { MOVIE_LISTS, type MovieQuery } from '../../core/models';
import { moviesResource } from '../../core/movies-api';
import { stillToCome } from '../../core/upcoming';
import type { CardDetail } from '../../shared/movie-card';
import { MovieGrid } from '../../shared/movie-grid';
import { Pagination } from '../../shared/pagination';
import { StateMessage } from '../../shared/state-message';

/**
 * Catalogue filtrable. Tout l'état vit dans l'URL (?liste=&genre=&annee=&page=)
 * et arrive dans le composant par les inputs grâce à withComponentInputBinding.
 */
@Component({
  selector: 'app-catalogue-page',
  imports: [RouterLink, MovieGrid, Pagination, StateMessage],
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
  }));
  protected readonly currentYear = new Date().getFullYear();

  protected readonly query = computed(() =>
    parseCatalogueParams({
      liste: this.liste(),
      genre: this.genre(),
      annee: this.annee(),
      page: this.page(),
    }),
  );
  protected readonly yearEnabled = computed(() => LISTS_WITH_YEAR.includes(this.query().list));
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
    return r ? plural(r.totalResults, 'film') : '';
  });

  protected update(change: Partial<MovieQuery>): void {
    // Tout changement de filtre ramène à la première page.
    const next = { ...this.query(), page: 1, ...change };
    void this.router.navigate([], { queryParams: toCatalogueParams(next) });
  }

  protected setGenre(value: string): void {
    this.update({ genre: value ? Number(value) : null });
  }

  protected setYear(value: string): void {
    const year = Number(value);
    if (!value) return this.update({ year: null });
    if (Number.isInteger(year) && year >= 1874 && year <= this.currentYear + 5)
      this.update({ year });
  }

  protected reset(): void {
    void this.router.navigate([], { queryParams: {} });
  }
}
