import { Injectable, computed } from '@angular/core';
import { genresResource } from './movies-api';

/** Liste des genres TMDB, chargée une fois pour toute l'application. */
@Injectable({ providedIn: 'root' })
export class GenreStore {
  private readonly resource = genresResource();
  readonly genres = computed(() =>
    [...(this.resource.hasValue() ? this.resource.value() : [])].sort((a, b) =>
      a.name.localeCompare(b.name, 'fr'),
    ),
  );
  private readonly byId = computed(() => new Map(this.genres().map((g) => [g.id, g.name])));

  name(id: number): string | undefined {
    return this.byId().get(id);
  }

  names(ids: number[], max = 2): string[] {
    return ids
      .map((id) => this.name(id))
      .filter((n): n is string => Boolean(n))
      .slice(0, max);
  }
}
