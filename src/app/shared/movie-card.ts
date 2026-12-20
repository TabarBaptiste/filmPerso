import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatCount, formatDate, formatRating } from '../core/format';
import type { MovieSummary } from '../core/models';
import { Poster } from './poster';
import { WatchlistButton } from './watchlist-button';

export type CardDetail = 'year' | 'date' | 'votes';

@Component({
  selector: 'app-movie-card',
  imports: [RouterLink, Poster, WatchlistButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="card__link" [routerLink]="['/film', movie().id]">
      <app-poster
        [path]="movie().posterPath"
        [title]="movie().title"
        [sizes]="sizes()"
        [priority]="priority()"
      />
      <span class="card__title" [attr.title]="movie().title">{{ movie().title }}</span>
      <span class="card__meta">
        {{ meta() }}
      </span>
    </a>
    <div class="card__action">
      <app-watchlist-button [movie]="movie()" [compact]="true" />
    </div>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      min-width: 0;
    }
    .card__link {
      display: grid;
      gap: 0.2rem;
      color: inherit;
      text-decoration: none;
      border-radius: var(--radius-sm);
    }
    app-poster {
      margin-bottom: 0.5rem;
      transition:
        transform 0.25s var(--ease),
        box-shadow 0.25s var(--ease);
    }
    .card__link:hover app-poster {
      transform: translateY(-3px);
      box-shadow: 0 14px 30px rgb(0 0 0 / 0.45);
    }
    .card__title {
      font-weight: 600;
      line-height: 1.25;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .card__meta {
      font-size: var(--text-sm);
      color: var(--ink-3);
      font-variant-numeric: tabular-nums;
    }
    .card__action {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      opacity: 0;
      transition: opacity 0.15s;
    }
    :host:hover .card__action,
    :host:focus-within .card__action,
    .card__action:has(.is-on) {
      opacity: 1;
    }
    @media (hover: none) {
      .card__action {
        opacity: 1;
      }
    }
  `,
})
export class MovieCard {
  readonly movie = input.required<MovieSummary>();
  /** « date » : jour de sortie (films à venir). « votes » : nombre de votes (classement). */
  readonly show = input<CardDetail>('year');
  readonly sizes = input('(min-width: 1200px) 200px, (min-width: 700px) 22vw, 42vw');
  readonly priority = input(false);

  protected readonly meta = computed(() => {
    const m = this.movie();
    const when = this.show() === 'date' ? formatDate(m.releaseDate, 'long') : m.year;
    const votes = this.show() === 'votes' ? ` (${formatCount(m.voteCount)} votes)` : '';
    const rating = m.rating !== null ? `★ ${formatRating(m.rating)}${votes}` : null;
    const parts = [m.reRelease ? 'Ressortie' : null, when, rating].filter(Boolean);
    return parts.join(' · ') || 'Date inconnue';
  });
}
