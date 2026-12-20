import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Mentions légales et confidentialité. */
@Component({
  selector: 'app-legal-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page legal">
      <header class="page__head">
        <h1 class="page__title">Mentions et confidentialité</h1>
      </header>

      <h2>Éditeur et hébergement</h2>
      <p>
        Bobine est un projet personnel et non commercial, publié par TabarBaptiste. Pour le
        contacter ou signaler un problème, ouvrez un ticket sur
        <a href="https://github.com/TabarBaptiste/filmPerso/issues" target="_blank" rel="noopener"
          >GitHub</a
        >. Le site est hébergé par Vercel Inc., qui conserve des journaux techniques (dont l’adresse
        IP) pour faire fonctionner le service.
      </p>

      <h2>Votre liste</h2>
      <p>
        Il n’y a ni compte ni cookie de suivi. Votre liste est enregistrée dans le stockage local de
        votre navigateur et n’est envoyée à aucun serveur. Elle disparaît si vous effacez les
        données du site. Vous pouvez la sauvegarder et la transférer depuis
        <a routerLink="/ma-liste">Ma liste</a>.
      </p>

      <h2>Services tiers</h2>
      <p>
        Les affiches et les logos sont chargés depuis les serveurs de TMDB, qui reçoivent alors
        votre adresse IP. La bande-annonce n’est chargée que lorsque vous la lancez, avec le lecteur
        YouTube en mode de confidentialité avancée (youtube-nocookie.com) ; YouTube peut alors
        déposer des données dans votre navigateur.
      </p>

      <h2>Données des films</h2>
      <p>
        Les informations viennent de TMDB et les disponibilités de JustWatch. Bobine n’est ni
        approuvé ni certifié par TMDB.
      </p>
    </div>
  `,
  styles: `
    .legal {
      max-width: 48rem;
    }
    h2 {
      margin: 2rem 0 0.5rem;
      font-size: var(--text-xl);
      font-weight: 650;
    }
    p {
      color: var(--ink-2);
    }
  `,
})
export default class LegalPage {}
