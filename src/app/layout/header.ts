import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { WatchlistStore } from '../core/watchlist.store';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#contenu">Aller au contenu</a>
    <header class="header">
      <a class="brand" routerLink="/" aria-label="Bobine, accueil">Bobine</a>
      <nav class="nav" aria-label="Navigation principale">
        <a routerLink="/films" routerLinkActive="is-active" ariaCurrentWhenActive="page">Films</a>
        <a routerLink="/ma-liste" routerLinkActive="is-active" ariaCurrentWhenActive="page">
          Ma liste
          @if (watchlist.toWatchCount(); as n) {
            <span class="count" [title]="n + ' à voir'" [attr.aria-label]="n + ' à voir'">{{
              n
            }}</span>
          }
        </a>
      </nav>
      <form class="search" role="search" (submit)="search($event, q.value)">
        <label class="visually-hidden" for="header-search">Rechercher un film</label>
        <app-icon name="search" [size]="18" />
        <input
          #q
          id="header-search"
          name="q"
          type="search"
          placeholder="Rechercher un film"
          autocomplete="off"
          enterkeyhint="search"
        />
      </form>
      <a class="search-link" routerLink="/recherche">
        <app-icon name="search" [size]="18" /> Rechercher
      </a>
    </header>
  `,
  styleUrl: './header.css',
})
export class Header {
  protected readonly watchlist = inject(WatchlistStore);
  private readonly router = inject(Router);

  protected search(event: Event, value: string): void {
    event.preventDefault();
    const q = value.trim();
    void this.router.navigate(['/recherche'], { queryParams: q ? { q } : {} });
    (event.target as HTMLFormElement).reset();
  }
}
