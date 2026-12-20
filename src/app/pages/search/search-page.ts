import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  untracked,
} from '@angular/core';
import { Router } from '@angular/router';
import { plural } from '../../core/format';
import { searchResource } from '../../core/movies-api';
import { Icon } from '../../shared/icon';
import { MovieGrid } from '../../shared/movie-grid';
import { Pagination } from '../../shared/pagination';
import { StateMessage } from '../../shared/state-message';

/** Recherche avec résultats au fil de la frappe ; la requête est gardée dans l'URL. */
@Component({
  selector: 'app-search-page',
  imports: [Icon, MovieGrid, Pagination, StateMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="page__head">
        <h1 class="page__title">Recherche</h1>
      </header>

      <form class="search-box" role="search" (submit)="$event.preventDefault()">
        <label class="visually-hidden" for="search-input">Titre du film</label>
        <app-icon name="search" [size]="22" />
        <input
          id="search-input"
          type="search"
          placeholder="Titre du film, par exemple Dune"
          autocomplete="off"
          enterkeyhint="search"
          [value]="text()"
          (input)="onInput($any($event.target).value)"
        />
      </form>

      @if (!query()) {
        <p class="hint">
          Tapez au moins deux lettres. Les titres français et originaux sont reconnus.
        </p>
      } @else if (resource.error()) {
        <app-state-message
          title="La recherche n’a pas abouti."
          detail="Vérifiez votre connexion puis réessayez."
          actionLabel="Réessayer"
          (action)="resource.reload()"
        />
      } @else if (result()?.totalResults === 0) {
        <app-state-message
          [title]="'Aucun film trouvé pour « ' + query() + ' ».'"
          detail="Vérifiez l’orthographe ou essayez le titre original."
        />
      } @else {
        <p class="hint" aria-live="polite">
          @if (result(); as r) {
            {{ count() }} pour « {{ query() }} »
          }
        </p>
        <app-movie-grid
          [movies]="result()?.results ?? []"
          [loading]="resource.isLoading() && !result()"
        />
        @if (result(); as r) {
          <app-pagination [page]="r.page" [totalPages]="r.totalPages" />
        }
      }
    </div>
  `,
  styles: `
    .search-box {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      max-width: 44rem;
      padding: 0 1.25rem;
      height: 3.75rem;
      border-radius: var(--radius);
      background: var(--surface);
      border: 1px solid var(--line);
      color: var(--ink-3);
    }
    .search-box:focus-within {
      border-color: var(--ink-3);
    }
    .search-box input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      font-size: var(--text-lg);
      color: var(--ink);
    }
    .hint {
      min-height: 1.5rem;
      margin: 1.25rem 0 2rem;
      color: var(--ink-2);
    }
  `,
})
export default class SearchPage {
  private readonly router = inject(Router);

  /** Paramètres d'URL ?q=&page= */
  readonly q = input<string>();
  readonly page = input<string>();

  /** Texte saisi : suit l'URL, mais peut être modifié localement. */
  protected readonly text = linkedSignal(() => this.q() ?? '');
  protected readonly query = computed(() => {
    const value = (this.q() ?? '').trim();
    return value.length >= 2 ? value : '';
  });
  private readonly pageNumber = computed(() => Math.max(1, Number(this.page()) || 1));

  protected readonly resource = searchResource(this.query, this.pageNumber);
  protected readonly result = computed(() =>
    this.resource.hasValue() ? this.resource.value() : null,
  );
  protected readonly count = computed(() => plural(this.result()?.totalResults ?? 0, 'film'));

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    effect((onCleanup) => {
      // Attend une courte pause dans la frappe avant de mettre l'URL à jour.
      const value = this.text().trim();
      if (value === untracked(() => (this.q() ?? '').trim())) return;
      this.timer = setTimeout(() => {
        void this.router.navigate([], {
          queryParams: { q: value || null, page: null },
          replaceUrl: true,
        });
      }, 300);
      onCleanup(() => clearTimeout(this.timer));
    });
  }

  protected onInput(value: string): void {
    this.text.set(value);
  }
}
