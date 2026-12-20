import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import type { MovieSummary } from './models';

export interface WatchlistItem {
  id: number;
  title: string;
  posterPath: string | null;
  year: number | null;
  rating: number | null;
  addedAt: string;
  seen: boolean;
}

export const WATCHLIST_STORAGE_KEY = 'bobine.watchlist.v1';

function isWatchlistItem(value: unknown): value is WatchlistItem {
  const item = value as WatchlistItem;
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.id === 'number' &&
    typeof item.title === 'string'
  );
}

/**
 * « Ma liste » : films à voir et déjà vus, conservés dans le localStorage.
 * Côté serveur la liste est vide ; elle est lue au démarrage dans le navigateur
 * et synchronisée entre les onglets ouverts.
 */
@Injectable({ providedIn: 'root' })
export class WatchlistStore {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly state = signal<WatchlistItem[]>([]);

  readonly items = this.state.asReadonly();
  readonly count = computed(() => this.state().length);
  readonly toWatchCount = computed(() => this.state().filter((i) => !i.seen).length);
  private readonly ids = computed(() => new Set(this.state().map((i) => i.id)));

  constructor() {
    if (!this.browser) return;
    this.state.set(this.read());
    window.addEventListener('storage', (event) => {
      if (event.key === WATCHLIST_STORAGE_KEY) this.state.set(this.read());
    });
  }

  has(id: number): boolean {
    return this.ids().has(id);
  }

  add(movie: Pick<MovieSummary, 'id' | 'title' | 'posterPath' | 'year' | 'rating'>): void {
    if (this.has(movie.id)) return;
    const item: WatchlistItem = {
      id: movie.id,
      title: movie.title,
      posterPath: movie.posterPath,
      year: movie.year,
      rating: movie.rating,
      addedAt: new Date().toISOString(),
      seen: false,
    };
    this.update((items) => [item, ...items]);
  }

  /** Retire un film et renvoie l'élément et sa position, pour pouvoir annuler. */
  remove(id: number): { item: WatchlistItem; index: number } | null {
    const index = this.state().findIndex((i) => i.id === id);
    if (index === -1) return null;
    const item = this.state()[index];
    this.update((items) => items.filter((i) => i.id !== id));
    return { item, index };
  }

  restore(item: WatchlistItem, index: number): void {
    if (this.has(item.id)) return;
    this.update((items) => [...items.slice(0, index), item, ...items.slice(index)]);
  }

  toggle(movie: Pick<MovieSummary, 'id' | 'title' | 'posterPath' | 'year' | 'rating'>): boolean {
    if (this.has(movie.id)) {
      this.remove(movie.id);
      return false;
    }
    this.add(movie);
    return true;
  }

  setSeen(id: number, seen: boolean): void {
    this.update((items) => items.map((i) => (i.id === id ? { ...i, seen } : i)));
  }

  /** Sauvegarde à conserver ou à transférer sur un autre appareil. */
  export(): string {
    return JSON.stringify(this.state(), null, 2);
  }

  /**
   * Ajoute les films d'une sauvegarde sans toucher à ceux déjà présents.
   * Renvoie le nombre de films ajoutés, ou null si le fichier n'en est pas une.
   */
  import(json: string): number | null {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      return null;
    }
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter(isWatchlistItem);
    if (parsed.length && !valid.length) return null;

    const known = new Set(this.ids());
    const added: WatchlistItem[] = [];
    for (const item of valid) {
      if (known.has(item.id)) continue;
      known.add(item.id);
      // Seuls les champs attendus, avec le bon type, sont repris.
      added.push({
        id: item.id,
        title: item.title,
        posterPath: typeof item.posterPath === 'string' ? item.posterPath : null,
        year: typeof item.year === 'number' ? item.year : null,
        rating: typeof item.rating === 'number' ? item.rating : null,
        addedAt: typeof item.addedAt === 'string' ? item.addedAt : new Date().toISOString(),
        seen: item.seen === true,
      });
    }
    if (added.length) this.update((items) => [...items, ...added]);
    return added.length;
  }

  private update(fn: (items: WatchlistItem[]) => WatchlistItem[]): void {
    this.state.update(fn);
    if (this.browser) {
      try {
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(this.state()));
      } catch {
        // Stockage plein ou désactivé : la liste reste valable pour la session.
      }
    }
  }

  private read(): WatchlistItem[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed.filter(isWatchlistItem) : [];
    } catch {
      return [];
    }
  }
}
