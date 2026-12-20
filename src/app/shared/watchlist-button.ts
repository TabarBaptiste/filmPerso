import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { MovieSummary } from '../core/models';
import { WatchlistStore } from '../core/watchlist.store';
import { Icon } from './icon';
import { ToastService } from './toast';

type WatchlistMovie = Pick<MovieSummary, 'id' | 'title' | 'posterPath' | 'year' | 'rating'>;

/** Ajoute ou retire un film de « Ma liste », avec annulation possible. */
@Component({
  selector: 'app-watchlist-button',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (compact()) {
      <button
        type="button"
        class="icon-button icon-button--overlay"
        [class.is-on]="saved()"
        [attr.aria-pressed]="saved()"
        [attr.aria-label]="
          (saved() ? 'Retirer de ma liste : ' : 'Ajouter à ma liste : ') + movie().title
        "
        (click)="toggle($event)"
      >
        <app-icon [name]="saved() ? 'bookmark-filled' : 'bookmark'" [size]="18" />
      </button>
    } @else {
      <button
        type="button"
        class="button"
        [class.button--on]="saved()"
        [attr.aria-pressed]="saved()"
        (click)="toggle($event)"
      >
        <app-icon [name]="saved() ? 'check' : 'bookmark'" [size]="18" />
        {{ saved() ? 'Dans ma liste' : 'Ajouter à ma liste' }}
      </button>
    }
  `,
  host: { style: 'display: contents' },
})
export class WatchlistButton {
  private readonly store = inject(WatchlistStore);
  private readonly toasts = inject(ToastService);

  readonly movie = input.required<WatchlistMovie>();
  readonly compact = input(false);

  protected readonly saved = computed(() => this.store.has(this.movie().id));

  protected toggle(event: Event): void {
    // Le bouton peut se trouver dans une carte cliquable.
    event.preventDefault();
    event.stopPropagation();
    const movie = this.movie();
    if (this.store.has(movie.id)) {
      const removed = this.store.remove(movie.id);
      this.toasts.show(`« ${movie.title} » a été retiré de votre liste.`, {
        label: 'Annuler',
        run: () => removed && this.store.restore(removed.item, removed.index),
      });
    } else {
      const first = this.store.count() === 0;
      this.store.add(movie);
      this.toasts.show(
        `« ${movie.title} » a été ajouté à votre liste.` +
          (first ? ' Elle reste enregistrée dans ce navigateur uniquement.' : ''),
        undefined,
        first ? 7000 : undefined,
      );
    }
  }
}
