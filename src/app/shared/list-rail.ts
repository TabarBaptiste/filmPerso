import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LIST_SLUGS } from '../core/catalogue-params';
import type { MovieList } from '../core/models';
import { moviesResource } from '../core/movies-api';
import { stillToCome } from '../core/upcoming';
import type { CardDetail } from './movie-card';
import { MovieRail } from './movie-rail';

/** Rangée qui charge elle-même une liste du catalogue. */
@Component({
  selector: 'app-list-rail',
  imports: [MovieRail],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-movie-rail
      [heading]="heading()"
      [movies]="movies()"
      [loading]="resource.isLoading()"
      [error]="!!resource.error()"
      [show]="show()"
      [link]="link()"
      (retry)="resource.reload()"
    />
  `,
})
export class ListRail {
  readonly list = input.required<MovieList>();
  readonly heading = input.required<string>();
  readonly show = input<CardDetail>('year');

  protected readonly resource = moviesResource(() => ({ list: this.list(), page: 1 }));
  protected readonly movies = computed(() =>
    this.resource.hasValue() ? stillToCome(this.list(), this.resource.value().results) : [],
  );
  protected readonly link = computed(
    (): { commands: string[]; queryParams: Record<string, string> } => ({
      commands: ['/films'],
      queryParams: this.list() === 'popular' ? {} : { liste: LIST_SLUGS[this.list()] },
    }),
  );
}
