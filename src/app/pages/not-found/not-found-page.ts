import { ChangeDetectionStrategy, Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <p class="code" aria-hidden="true">404</p>
      <h1 class="page__title">Cette page n’existe pas.</h1>
      <p class="page__lead">L’adresse est peut-être mal saisie, ou la page a changé de place.</p>
      <div class="actions">
        <a class="button button--primary" routerLink="/">Retour à l’accueil</a>
        <a class="button" routerLink="/films">Parcourir les films</a>
      </div>
    </div>
  `,
  styles: `
    .code {
      font-size: clamp(6rem, 20vw, 14rem);
      font-weight: 750;
      line-height: 0.85;
      letter-spacing: -0.06em;
      color: var(--surface-2);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 2rem;
    }
  `,
})
export default class NotFoundPage {
  constructor() {
    // Côté serveur : renvoie un vrai statut 404 aux robots et aux outils.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;
  }
}
