import { addDays } from '../app/core/format';
import type { TmdbReleaseDates } from './tmdb-types';

/** Au-delà de cet écart avec la première sortie, une nouvelle sortie est une ressortie. */
export const RERELEASE_AFTER_DAYS = 180;

/** Sorties en salle (limitée ou nationale) d'un pays, de la plus ancienne à la plus récente. */
export function theatricalDates(data: TmdbReleaseDates | undefined, region: string): string[] {
  const country = data?.results.find((r) => r.iso_3166_1 === region);
  const dates = (country?.release_dates ?? [])
    .filter((d) => (d.type === 2 || d.type === 3) && d.release_date)
    .map((d) => d.release_date!.slice(0, 10));
  return [...new Set(dates)].sort();
}

/**
 * Prochaine sortie d'un film « bientôt en salle ». Renvoie null s'il n'y en a pas,
 * ou si le film est déjà à l'affiche.
 */
export function nextRelease(
  dates: string[],
  today: string,
): { date: string; reRelease: boolean } | null {
  const date = dates.find((d) => d > today);
  if (!date) return null;
  const past = dates.filter((d) => d <= today);
  if (past.some((d) => d >= addDays(today, -RERELEASE_AFTER_DAYS))) return null;
  return { date, reRelease: past.length > 0 };
}

/** Ressortie en cours (six dernières semaines) ou à venir. */
export function currentReRelease(dates: string[], today: string): string | null {
  const [first] = dates;
  if (!first) return null;
  const limit = addDays(first, RERELEASE_AFTER_DAYS);
  return dates.find((d) => d > limit && d >= addDays(today, -42)) ?? null;
}
