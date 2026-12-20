import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { MovieSummary } from '../core/models';
import { MovieCard, type CardDetail } from './movie-card';

@Component({
  selector: 'app-movie-grid',
  imports: [MovieCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="grid" [attr.aria-busy]="loading()">
      @if (loading()) {
        @for (i of placeholders; track i) {
          <li><div class="skeleton skeleton--poster"></div></li>
        }
      } @else {
        @for (movie of movies(); track movie.id; let i = $index) {
          <li><app-movie-card [movie]="movie" [show]="show()" [priority]="i < 6" /></li>
        }
      }
    </ul>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(10rem, 42vw), 1fr));
      gap: 2rem 1.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
  `,
})
export class MovieGrid {
  readonly movies = input<MovieSummary[]>([]);
  readonly loading = input(false);
  readonly show = input<CardDetail>('year');
  protected readonly placeholders = Array.from({ length: 12 }, (_, i) => i);
}
