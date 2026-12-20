import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';

/** Pagination par liens : chaque page a sa propre URL (partage, retour arrière). */
@Component({
  selector: 'app-pagination',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (total() > 1) {
      <nav class="pagination" aria-label="Pagination">
        @if (page() > 1) {
          <a
            class="button"
            [routerLink]="[]"
            [queryParams]="{ page: page() - 1 }"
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
        <span class="pagination__label">Page {{ page() }} sur {{ total() }}</span>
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
      </nav>
    }
  `,
  styles: `
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-top: 3rem;
    }
    .pagination__label {
      color: var(--ink-2);
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  protected readonly total = computed(() => Math.max(1, this.totalPages()));
}
