import { scrape, ScrapeError } from '../server/scraper/index.js';

// Vercel serverless function: GET /api/scrape?url=<link toko atau produk>
const cache = new Map(); // warm-instance cache keeps repeat lookups instant

export default async function handler(req, res) {
  const params = new URL(req.url, 'http://x').searchParams;
  const url = params.get('url');
  const limit = Math.min(100, Math.max(1, parseInt(params.get('limit'), 10) || 60));
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('content-type', 'application/json; charset=utf-8');
  if (params.has('ping')) return send(res, 200, { ok: true });
  if (!url) return send(res, 400, { error: 'Parameter url wajib diisi.' });

  const key = `${url}|${limit}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < 10 * 60e3) return send(res, 200, hit.data, true);

  try {
    const data = await scrape(url, { limit });
    cache.set(key, { t: Date.now(), data });
    if (cache.size > 200) cache.delete(cache.keys().next().value);
    return send(res, 200, data, true);
  } catch (err) {
    const status = err instanceof ScrapeError ? err.status : 500;
    return send(res, status, { error: err.message || 'Terjadi kesalahan.', hint: err.hint || null });
  }
}

function send(res, status, body, cacheable = false) {
  res.statusCode = status;
  if (cacheable) res.setHeader('cache-control', 'public, s-maxage=600, stale-while-revalidate=3600');
  res.end(JSON.stringify(body));
}
