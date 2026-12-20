// Fonction Vercel : délègue chaque requête au serveur Express construit par Angular
// (rendu des pages + routes /api). Les fichiers statiques sont servis par le CDN.
export default async function handler(req, res) {
  const { reqHandler } = await import('../dist/bobine/server/server.mjs');
  return reqHandler(req, res);
}
