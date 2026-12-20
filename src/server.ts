import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createApiRouter } from './server/api';
import { TmdbClient } from './server/tmdb-client';

// En local, les secrets viennent du fichier .env (voir .env.example).
if (existsSync('.env')) process.loadEnvFile('.env');

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.disable('x-powered-by');
const angularApp = new AngularNodeAppEngine();

const tmdb = new TmdbClient({
  accessToken: process.env['TMDB_ACCESS_TOKEN'],
  apiKey: process.env['TMDB_API_KEY'],
  language: 'fr-FR',
  baseUrl: process.env['TMDB_BASE_URL'],
});

if (!tmdb.configured) {
  console.warn('[bobine] Aucune clé TMDB : les routes /api répondront 503.');
}

/** API JSON : le navigateur ne voit jamais la clé TMDB. */
app.use('/api', createApiRouter(tmdb, process.env['TMDB_REGION'] ?? 'FR'));

/** Fichiers statiques du build navigateur. */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/** Tout le reste est rendu par Angular côté serveur. */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`Bobine écoute sur http://localhost:${port}`);
  });
}

/** Point d'entrée utilisé par le CLI Angular et par Vercel. */
export const reqHandler = createNodeRequestHandler(app);
