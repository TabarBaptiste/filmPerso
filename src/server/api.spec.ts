import express from 'express';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApiRouter } from './api';
import { tmdbDetail, tmdbMovie, tmdbPage } from './testing/fixtures';
import { TmdbClient } from './tmdb-client';

/** Démarre l'API sur un port libre avec un faux `fetch` à la place de TMDB. */
async function startApi(fakeFetch: (url: URL) => Response | Promise<Response>, configured = true) {
  const calls: URL[] = [];
  const tmdb = new TmdbClient({
    accessToken: configured ? 'jeton-de-test' : undefined,
    fetch: (async (input: URL) => {
      calls.push(input);
      return fakeFetch(input);
    }) as typeof fetch,
  });
  const app = express().use('/api', createApiRouter(tmdb, 'FR'));
  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  return { base, calls, close: () => new Promise((r) => server.close(r)) };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('API /api', () => {
  it('liste les films via discover et met la réponse en cache', async () => {
    const api = await startApi(() => json(tmdbPage([tmdbMovie()])));
    const first = await fetch(`${api.base}/movies?list=popular&genre=18&page=2`);
    const body = await first.json();
    await fetch(`${api.base}/movies?list=popular&genre=18&page=2`);
    await api.close();

    expect(first.status).toBe(200);
    expect(first.headers.get('cache-control')).toContain('s-maxage');
    expect(body.results[0]).toMatchObject({ id: 550, title: 'Fight Club', year: 1999 });
    expect(api.calls).toHaveLength(1);
    expect(api.calls[0].pathname).toBe('/3/discover/movie');
    expect(api.calls[0].searchParams.get('with_genres')).toBe('18');
    expect(api.calls[0].searchParams.get('language')).toBe('fr-FR');
    expect(api.calls[0].searchParams.has('api_key')).toBe(false);
  });

  it('renvoie la fiche complète d’un film', async () => {
    const api = await startApi(() => json(tmdbDetail()));
    const res = await fetch(`${api.base}/movies/550`);
    const body = await res.json();
    await api.close();

    expect(body.trailer.key).toBe('vf');
    expect(body.directors[0].name).toBe('David Fincher');
    expect(api.calls[0].searchParams.get('append_to_response')).toContain('credits');
  });

  it('répond 400 pour un paramètre invalide sans appeler TMDB', async () => {
    const api = await startApi(() => json({}));
    const res = await fetch(`${api.base}/movies?list=nimporte`);
    await api.close();
    expect(res.status).toBe(400);
    expect(api.calls).toHaveLength(0);
  });

  it('transmet le 404 de TMDB', async () => {
    const api = await startApi(() => json({ status_message: 'not found' }, 404));
    const res = await fetch(`${api.base}/movies/999999999`);
    await api.close();
    expect(res.status).toBe(404);
  });

  it('répond 503 quand la clé TMDB manque', async () => {
    const api = await startApi(() => json({}), false);
    const res = await fetch(`${api.base}/genres`);
    const body = await res.json();
    await api.close();
    expect(res.status).toBe(503);
    expect(body.message).toContain('TMDB_ACCESS_TOKEN');
  });

  it('répond 404 pour une route inconnue', async () => {
    const api = await startApi(() => json({}));
    const res = await fetch(`${api.base}/rien`);
    await api.close();
    expect(res.status).toBe(404);
  });
});
