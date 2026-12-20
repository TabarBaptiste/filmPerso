import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icon } from './icon';

/** Pagination par liens : chaque page a sa propre URL (partage, retour arrière). */
@Component({
  selector: 'app-pagination',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (total() > 1) {
      <nav class="pagination" aria-label="Pagination">
        @if (page() > 2) {
          <a
            class="link-button"
            [routerLink]="[]"
            [queryParams]="{ page: null }"
            queryParamsHandling="merge"
          >
            Première
          </a>
        }
        @if (page() > 1) {
          <a
            class="button"
            [routerLink]="[]"
            [queryParams]="{ page: page() > 2 ? page() - 1 : null }"
            queryParamsHandling="merge"
            rel="prev"
          >
            <app-icon name="chevron-left" [size]="18" /> Précédente
          </a>
        } @else {
          <span class="button is-disabled" aria-hidden="true">
            <app-icon name="chevron-left" [size]="18" /> Précédente
          </span>
        }
        <form class="pagination__label" novalidate (submit)="go($event, field.value)">
          <label for="page">Page</label>
          <input
            #field
            id="page"
            type="number"
            inputmode="numeric"
            min="1"
            [max]="total()"
            [value]="page()"
          />
          <span>sur {{ total() }}</span>
        </form>
        @if (page() < total()) {
          <a
            class="button"
            [routerLink]="[]"
            [queryParams]="{ page: page() + 1 }"
            queryParamsHandling="merge"
            rel="next"
          >
            Suivante <app-icon name="chevron-right" [size]="18" />
          </a>
        } @else {
          <span class="button is-disabled" aria-hidden="true">
            Suivante <app-icon name="chevron-right" [size]="18" />
          </span>
        }
        @if (page() < total() - 1) {
          <a
            class="link-button"
            [routerLink]="[]"
            [queryParams]="{ page: total() }"
            queryParamsHandling="merge"
          >
            Dernière
          </a>
        }
      </nav>
      <p class="pagination__note">
        20 films par page.
        @if (total() >= 500) {
          Seules les 500 premières pages sont consultables : affinez les filtres pour voir le reste.
        }
      </p>
    }
  `,
  styles: `
    .pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-top: 3rem;
    }
    .pagination__label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--ink-2);
      font-variant-numeric: tabular-nums;
    }
    input {
      width: 4.5rem;
      height: 2.75rem;
      padding: 0 0.5rem;
      text-align: center;
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      background: var(--surface);
    }
    .pagination__note {
      margin-top: 0.75rem;
      text-align: center;
      font-size: var(--text-sm);
      color: var(--ink-3);
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  protected readonly total = computed(() => Math.max(1, this.totalPages()));
  private readonly router = inject(Router);

  /** Saut direct à une page ; une valeur hors limites est ramenée dans la plage. */
  protected go(event: Event, value: string): void {
    event.preventDefault();
    const page = Math.min(this.total(), Math.max(1, Math.trunc(Number(value)) || this.page()));
    void this.router.navigate([], {
      queryParams: { page: page > 1 ? page : null },
      queryParamsHandling: 'merge',
    });
  }
}
