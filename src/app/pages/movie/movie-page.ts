import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import {
  countryName,
  formatDate,
  formatRating,
  formatRuntime,
  formatUsd,
  languageName,
  plural,
  todayInParis,
} from '../../core/format';
import type { Video } from '../../core/models';
import { movieResource } from '../../core/movies-api';
import { tmdbImageUrl } from '../../core/tmdb-image';
import { Icon } from '../../shared/icon';
import { MovieRail } from '../../shared/movie-rail';
import { Poster } from '../../shared/poster';
import { StateMessage } from '../../shared/state-message';
import { WatchlistButton } from '../../shared/watchlist-button';

/** Classification française : « 12 » → « Interdit aux moins de 12 ans ». */
export function certificationLabel(cert: string | null): string | null {
  if (!cert) return null;
  if (/^\d+$/.test(cert)) return `Interdit aux moins de ${cert} ans`;
  if (cert === 'U' || cert === 'TP') return 'Tous publics';
  if (cert === 'NR') return 'Non classé';
  return cert;
}

/** Langue de la bande-annonce, annoncée avant la lecture. */
export function trailerLabel(trailer: Video | null): string {
  if (!trailer?.language) return 'Bande-annonce';
  if (/vost/i.test(trailer.name)) return 'Bande-annonce (VOSTFR)';
  return `Bande-annonce en ${languageName(trailer.language).toLowerCase()}`;
}

@Component({
  selector: 'app-movie-page',
  imports: [NgOptimizedImage, RouterLink, Icon, MovieRail, Poster, StateMessage, WatchlistButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './movie-page.html',
  styleUrl: './movie-page.css',
})
export default class MoviePage {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly sanitizer = inject(DomSanitizer);

  /** Paramètre de route `:id`. */
  readonly id = input.required<string>();

  private readonly movieId = computed(() => {
    const n = Number(this.id());
    return Number.isInteger(n) && n > 0 ? n : undefined;
  });
  protected readonly resource = movieResource(this.movieId);
  protected readonly movie = computed(() =>
    this.resource.hasValue() ? this.resource.value() : null,
  );
  protected readonly notFound = computed(() => {
    const error = this.resource.error() as { status?: number } | undefined;
    return !this.movieId() || error?.status === 404;
  });

  /** Remis à zéro à chaque changement de film. */
  protected readonly backdropFailed = linkedSignal({
    source: this.movieId,
    computation: () => false,
  });
  protected readonly backdrop = computed(() =>
    this.backdropFailed() ? null : (this.movie()?.backdropPath ?? null),
  );

  protected readonly facts = computed(() => {
    const m = this.movie();
    if (!m) return [];
    return [m.year, formatRuntime(m.runtime), certificationLabel(m.certification)].filter(
      (v): v is string | number => Boolean(v),
    );
  });

  protected readonly details = computed(() => {
    const m = this.movie();
    if (!m) return [];
    const rows: [string, string | null][] = [
      ['Titre original', m.originalTitle !== m.title ? m.originalTitle : null],
      m.franceReleaseDate
        ? ['Sortie en France', formatDate(m.franceReleaseDate)]
        : ['Sortie (hors salles françaises)', formatDate(m.releaseDate)],
      ['Ressortie en salle', formatDate(m.reReleaseDate)],
      ['Langue originale', languageName(m.originalLanguage)],
      ['Pays', m.countries.map(countryName).join(', ') || null],
      ['Budget', formatUsd(m.budget)],
      ['Recettes mondiales', formatUsd(m.revenue)],
    ];
    return rows.filter((r): r is [string, string] => Boolean(r[1]));
  });

  protected readonly rating = computed(() => {
    const m = this.movie();
    return m?.rating != null ? formatRating(m.rating) : null;
  });
  protected readonly votes = computed(() => plural(this.movie()?.voteCount ?? 0, 'vote'));
  protected readonly unreleased = computed(() => {
    const m = this.movie();
    const date = m?.franceReleaseDate ?? m?.releaseDate;
    return !!date && date > todayInParis();
  });
  protected readonly offers = computed(() => {
    const p = this.movie()?.providers;
    if (!p) return [];
    return [
      { label: 'Abonnement', items: p.flatrate },
      { label: 'Gratuit', items: p.free },
      { label: 'Location', items: p.rent },
      { label: 'Achat', items: p.buy },
    ].filter((group) => group.items.length);
  });
  protected readonly trailerLabel = computed(() => trailerLabel(this.movie()?.trailer ?? null));

  protected readonly trailerOpen = signal(false);
  protected readonly trailerUrl = computed(() => {
    const key = this.movie()?.trailer?.key;
    return key
      ? this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://www.youtube-nocookie.com/embed/${encodeURIComponent(key)}?autoplay=1&rel=0`,
        )
      : null;
  });
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('trailerDialog');

  protected readonly names = (people: { name: string }[]) => people.map((p) => p.name).join(', ');
  protected readonly logo = (path: string) => tmdbImageUrl(path, 'logo', 92);

  constructor() {
    // Titre et balises de partage, aussi présents dans le HTML rendu côté serveur.
    effect(() => {
      const m = this.movie();
      if (!m) return;
      const description = m.overview || `Fiche du film ${m.title}`;
      this.title.setTitle(`${m.title}${m.year ? ` (${m.year})` : ''} · Bobine`);
      this.meta.updateTag({ name: 'description', content: description.slice(0, 160) });
      this.meta.updateTag({ property: 'og:title', content: m.title });
      this.meta.updateTag({ property: 'og:description', content: description.slice(0, 200) });
      if (m.backdropPath) {
        this.meta.updateTag({
          property: 'og:image',
          content: tmdbImageUrl(m.backdropPath, 'backdrop', 1280),
        });
      }
    });
  }

  protected openTrailer(): void {
    this.trailerOpen.set(true);
    this.dialog()?.nativeElement.showModal();
  }

  protected closeTrailer(): void {
    this.dialog()?.nativeElement.close();
  }

  /** Appelé par l'événement `close` du dialogue (Échap compris) : coupe la vidéo. */
  protected onDialogClose(): void {
    this.trailerOpen.set(false);
  }
}
