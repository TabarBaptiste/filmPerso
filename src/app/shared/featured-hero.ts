import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { excerpt, formatRating } from '../core/format';
import { GenreStore } from '../core/genre.store';
import { trendingResource } from '../core/movies-api';
import { Icon } from './icon';
import { StateMessage } from './state-message';
import { WatchlistButton } from './watchlist-button';

/** Grand visuel des films les plus populaires de la semaine. */
@Component({
  selector: 'app-featured-hero',
  imports: [NgOptimizedImage, RouterLink, Icon, StateMessage, WatchlistButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './featured-hero.html',
  styleUrl: './featured-hero.css',
})
export class FeaturedHero {
  /** Niveau du titre du film : 2 quand la page a déjà son propre titre. */
  readonly titleLevel = input<1 | 2>(1);
  protected readonly genres = inject(GenreStore);
  protected readonly trending = trendingResource();

  /** Les cinq films les plus vus de la semaine qui ont une image de fond. */
  protected readonly picks = computed(() =>
    (this.trending.hasValue() ? this.trending.value().results : [])
      .filter((m) => m.backdropPath)
      .slice(0, 5),
  );
  protected readonly selectedIndex = signal(0);
  protected readonly featured = computed(() => this.picks()[this.selectedIndex()] ?? null);

  protected readonly featuredMeta = computed(() => {
    const movie = this.featured();
    if (!movie) return '';
    return [
      movie.year,
      this.genres.names(movie.genreIds).join(', '),
      movie.rating !== null ? `★ ${formatRating(movie.rating)}` : null,
    ]
      .filter(Boolean)
      .join(' · ');
  });

  /** Résumé raccourci sur un mot entier, pour ne pas être coupé par la mise en page. */
  protected readonly featuredOverview = computed(() =>
    excerpt(this.featured()?.overview ?? '', 130),
  );

  protected select(index: number): void {
    this.selectedIndex.set(index);
  }
}
