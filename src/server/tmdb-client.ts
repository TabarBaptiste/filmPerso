import { TtlCache } from './cache';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export class TmdbError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'TmdbError';
  }
}

export interface TmdbClientOptions {
  /** Clé API v3 (`api_key`). */
  apiKey?: string;
  /** Jeton d'accès en lecture v4 (en-tête Bearer), prioritaire sur la clé v3. */
  accessToken?: string;
  language?: string;
  /** Adresse de l'API, remplaçable pour les tests. */
  baseUrl?: string;
  fetch?: typeof fetch;
  cache?: TtlCache<unknown>;
  timeoutMs?: number;
}

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

/**
 * Client HTTP minimal pour TMDB : authentification, langue par défaut,
 * délai maximal et cache mémoire des réponses.
 */
export class TmdbClient {
  private readonly fetchFn: typeof fetch;
  private readonly cache: TtlCache<unknown>;

  constructor(private readonly options: TmdbClientOptions) {
    this.fetchFn = options.fetch ?? fetch;
    this.cache = options.cache ?? new TtlCache<unknown>(500);
  }

  get configured(): boolean {
    return Boolean(this.options.accessToken || this.options.apiKey);
  }

  async get<T>(path: string, params: QueryParams = {}, ttlMs = 10 * 60_000): Promise<T> {
    if (!this.configured) {
      throw new TmdbError(
        503,
        'La clé TMDB est absente : définissez TMDB_ACCESS_TOKEN ou TMDB_API_KEY.',
      );
    }

    const url = new URL((this.options.baseUrl ?? TMDB_BASE_URL) + path);
    const query: QueryParams = { language: this.options.language ?? 'fr-FR', ...params };
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '')
        url.searchParams.set(key, String(value));
    }
    url.searchParams.sort();

    const cacheKey = url.toString();
    const cached = this.cache.get(cacheKey);
    if (cached !== undefined) return cached as T;

    const headers: Record<string, string> = { accept: 'application/json' };
    if (this.options.accessToken) {
      headers['authorization'] = `Bearer ${this.options.accessToken}`;
    } else if (this.options.apiKey) {
      url.searchParams.set('api_key', this.options.apiKey);
    }

    let response: Response;
    try {
      response = await this.fetchFn(url, {
        headers,
        signal: AbortSignal.timeout(this.options.timeoutMs ?? 8000),
      });
    } catch {
      throw new TmdbError(504, 'TMDB ne répond pas.');
    }

    if (response.status === 404) throw new TmdbError(404, 'Ressource introuvable.');
    if (!response.ok) throw new TmdbError(502, `TMDB a répondu ${response.status}.`);

    const data = (await response.json()) as T;
    this.cache.set(cacheKey, data, ttlMs);
    return data;
  }
}
