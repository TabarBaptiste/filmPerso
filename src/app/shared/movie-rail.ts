import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { MovieSummary } from '../core/models';
import { Icon } from './icon';
import { MovieCard, type CardDetail } from './movie-card';

/** Rangée de films défilant horizontalement (souris, clavier, tactile). */
@Component({
  selector: 'app-movie-rail',
  imports: [RouterLink, MovieCard, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rail__head">
      <h2 class="rail__title" [id]="headingId()">{{ heading() }}</h2>
      @if (link(); as l) {
        <a
          class="rail__more"
          [routerLink]="l.commands"
          [queryParams]="l.queryParams ?? null"
          [attr.aria-label]="'Tout voir : ' + heading()"
        >
          Tout voir <app-icon name="arrow-right" [size]="18" />
        </a>
      }
      <div class="rail__nav">
        <button
          type="button"
          class="icon-button"
          aria-label="Films précédents"
          (click)="scroll(-1)"
        >
          <app-icon name="chevron-left" />
        </button>
        <button type="button" class="icon-button" aria-label="Films suivants" (click)="scroll(1)">
          <app-icon name="chevron-right" />
        </button>
      </div>
    </div>

    @if (error()) {
      <p class="rail__error">
        Cette rangée n'a pas pu être chargée.
        <button type="button" class="link-button" (click)="retry.emit()">Réessayer</button>
      </p>
    } @else {
      <ul class="rail__track" #track [attr.aria-labelledby]="headingId()" tabindex="0">
        @if (loading()) {
          @for (i of placeholders; track i) {
            <li class="rail__item"><div class="skeleton skeleton--poster"></div></li>
          }
        } @else {
          @for (movie of movies(); track movie.id) {
            <li class="rail__item">
              <app-movie-card [movie]="movie" [show]="show()" sizes="180px" />
            </li>
          }
        }
      </ul>
    }
  `,
  styleUrl: './movie-rail.css',
})
export class MovieRail {
  readonly heading = input.required<string>();
  readonly movies = input<MovieSummary[]>([]);
  readonly loading = input(false);
  readonly error = input(false);
  readonly show = input<CardDetail>('year');
  readonly link = input<{ commands: string[]; queryParams?: Record<string, string> } | null>(null);
  readonly retry = output<void>();

  protected readonly headingId = computed(
    () =>
      'rail-' +
      this.heading()
        .normalize('NFD')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .toLowerCase(),
  );
  protected readonly placeholders = Array.from({ length: 8 }, (_, i) => i);
  private readonly track = viewChild<ElementRef<HTMLElement>>('track');

  protected scroll(direction: 1 | -1): void {
    const el = this.track()?.nativeElement;
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
  }
}
