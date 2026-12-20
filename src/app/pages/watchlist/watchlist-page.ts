import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { formatRating, plural } from '../../core/format';
import { WatchlistStore, type WatchlistItem } from '../../core/watchlist.store';
import { Icon } from '../../shared/icon';
import { Poster } from '../../shared/poster';
import { ToastService } from '../../shared/toast';

export type WatchlistSort = 'ajout' | 'titre' | 'note' | 'annee';

export const SORTS: Record<
  WatchlistSort,
  { label: string; compare: (a: WatchlistItem, b: WatchlistItem) => number }
> = {
  ajout: { label: 'Ajout récent', compare: (a, b) => b.addedAt.localeCompare(a.addedAt) },
  titre: { label: 'Titre', compare: (a, b) => a.title.localeCompare(b.title, 'fr') },
  note: { label: 'Note', compare: (a, b) => (b.rating ?? -1) - (a.rating ?? -1) },
  annee: { label: 'Année de sortie', compare: (a, b) => (b.year ?? 0) - (a.year ?? 0) },
};

@Component({
  selector: 'app-watchlist-page',
  imports: [RouterLink, Icon, Poster],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './watchlist-page.html',
  styleUrl: './watchlist-page.css',
})
export default class WatchlistPage {
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  protected readonly store = inject(WatchlistStore);

  /** ?vue=vus et ?tri=titre|note|annee */
  readonly vue = input<string>();
  readonly tri = input<string>();

  protected readonly showSeen = computed(() => this.vue() === 'vus');
  protected readonly sort = computed<WatchlistSort>(() => {
    const t = this.tri() as WatchlistSort;
    return t in SORTS ? t : 'ajout';
  });
  protected readonly sorts = Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }));

  protected readonly seenCount = computed(() => this.store.count() - this.store.toWatchCount());
  protected readonly items = computed(() =>
    this.store
      .items()
      .filter((i) => i.seen === this.showSeen())
      .sort(SORTS[this.sort()].compare),
  );

  protected readonly rating = formatRating;
  protected readonly plural = plural;

  protected setSort(value: string): void {
    void this.router.navigate([], {
      queryParams: { tri: value === 'ajout' ? null : value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected markSeen(item: WatchlistItem, seen: boolean): void {
    this.store.setSeen(item.id, seen);
    this.toasts.show(
      seen
        ? `« ${item.title} » est rangé dans vos films vus.`
        : `« ${item.title} » revient dans les films à voir.`,
      { label: 'Annuler', run: () => this.store.setSeen(item.id, !seen) },
    );
  }

  protected remove(item: WatchlistItem): void {
    const removed = this.store.remove(item.id);
    if (!removed) return;
    this.toasts.show(`« ${item.title} » a été retiré de votre liste.`, {
      label: 'Annuler',
      run: () => this.store.restore(removed.item, removed.index),
    });
  }
}
