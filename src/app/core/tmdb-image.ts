import type { ImageLoaderConfig } from '@angular/common';

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/';

/** Tailles servies par TMDB pour chaque type d'image. */
const SIZES = {
  poster: [92, 154, 185, 342, 500, 780],
  backdrop: [300, 780, 1280],
  profile: [45, 185, 632],
  logo: [45, 92, 154, 185, 300, 500],
} as const;

export type TmdbImageKind = keyof typeof SIZES;

/** Choisit la plus petite taille TMDB au moins aussi large que demandé. */
export function tmdbSize(kind: TmdbImageKind, width?: number): string {
  if (!width) return 'original';
  const size = SIZES[kind].find((s) => s >= width);
  return size ? `w${size}` : 'original';
}

export function tmdbImageUrl(path: string, kind: TmdbImageKind, width?: number): string {
  return `${TMDB_IMAGE_BASE}${tmdbSize(kind, width)}${path}`;
}

/**
 * Loader pour NgOptimizedImage : `ngSrc` reçoit le chemin TMDB (« /abc.jpg »)
 * et `loaderParams` le type d'image.
 */
export function tmdbImageLoader(config: ImageLoaderConfig): string {
  const kind = (config.loaderParams?.['kind'] as TmdbImageKind | undefined) ?? 'poster';
  return tmdbImageUrl(config.src, kind, config.width);
}
