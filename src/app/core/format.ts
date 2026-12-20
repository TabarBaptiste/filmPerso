/** Mise en forme des valeurs affichées, en français. */

const numberFr = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});
const usd = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumSignificantDigits: 3,
});
const longDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const shortDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const languages = new Intl.DisplayNames(['fr'], { type: 'language' });
const regions = new Intl.DisplayNames(['fr'], { type: 'region' });

export const formatRating = (rating: number | null): string =>
  rating === null ? '–' : numberFr.format(rating);

/** 135 → « 2 h 15 » */
export function formatRuntime(minutes: number | null): string | null {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

export const formatUsd = (amount: number | null): string | null =>
  amount ? usd.format(amount) : null;

export function formatDate(iso: string | null, style: 'long' | 'short' = 'long'): string | null {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return (style === 'long' ? longDate : shortDate).format(date);
}

export function languageName(code: string): string {
  try {
    const name = languages.of(code);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : code;
  } catch {
    return code;
  }
}

export function countryName(code: string): string {
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${new Intl.NumberFormat('fr-FR').format(count)} ${count > 1 ? pluralForm : singular}`;
}

/** Raccourcit un texte à `max` caractères environ, sans couper un mot. */
export function excerpt(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const end = cut.lastIndexOf(' ');
  return `${(end > 0 ? cut.slice(0, end) : clean.slice(0, max)).replace(/[\s,;:.–-]+$/, '')}…`;
}

const parisDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' });

/** Date du jour en France, au format AAAA-MM-JJ. */
export const todayInParis = (now = new Date()): string => parisDay.format(now);

/** Ajoute (ou retire) des jours à une date AAAA-MM-JJ. */
export const addDays = (iso: string, days: number): string =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export const formatCount = (n: number): string =>
  new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumSignificantDigits: 2 }).format(n);
