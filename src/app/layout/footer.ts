import { ChangeDetectionStrategy, Component, VERSION } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <p>
        Données et images fournies par
        <a href="https://www.themoviedb.org" rel="noopener" target="_blank">TMDB</a>. Bobine utilise
        l'API TMDB sans être approuvé ni certifié par TMDB. Disponibilités en streaming :
        <a href="https://www.justwatch.com" rel="noopener" target="_blank">JustWatch</a>.
      </p>
      <p>
        <a routerLink="/mentions-legales">Mentions et confidentialité</a> ·
        <a href="https://github.com/TabarBaptiste/filmPerso" rel="noopener" target="_blank"
          >Code source</a
        >
        · Angular {{ version }}
      </p>
    </footer>
  `,
  styles: `
    .footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 1rem 3rem;
      margin-top: 6rem;
      padding: 2rem var(--gutter) 3rem;
      border-top: 1px solid var(--line);
      font-size: var(--text-sm);
      color: var(--ink-3);
    }
    .footer p {
      max-width: 52rem;
    }
    a {
      color: var(--ink-2);
    }
  `,
})
export class Footer {
  protected readonly version = VERSION.major;
}
