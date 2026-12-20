import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Affiche de film au format 2:3. Sans image, la place est gardée et le titre
 * est composé en typographie pour que la grille reste lisible.
 */
@Component({
  selector: 'app-poster',
  imports: [NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (path(); as src) {
      <img
        [ngSrc]="src"
        [loaderParams]="{ kind: 'poster' }"
        [alt]="alt() ? 'Affiche de ' + title() : ''"
        [sizes]="sizes()"
        [priority]="priority()"
        fill
      />
    } @else {
      <span class="fallback" aria-hidden="true">{{ title() }}</span>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      container-type: inline-size;
      aspect-ratio: 2 / 3;
      overflow: hidden;
      border-radius: var(--radius-sm);
      background: var(--surface-2);
    }
    img {
      object-fit: cover;
    }
    .fallback {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: flex-end;
      padding: 8cqi;
      font-size: clamp(0.55rem, 9cqi, 1.05rem);
      font-weight: 650;
      line-height: 1.1;
      letter-spacing: -0.01em;
      color: var(--ink-2);
      background: linear-gradient(160deg, var(--surface-2), var(--surface));
    }
  `,
})
export class Poster {
  readonly path = input<string | null>(null);
  readonly title = input.required<string>();
  readonly sizes = input('(min-width: 1200px) 200px, (min-width: 700px) 22vw, 42vw');
  readonly priority = input(false);
  /** Faux quand l'image est décorative (le titre est déjà écrit à côté). */
  readonly alt = input(false);
}
