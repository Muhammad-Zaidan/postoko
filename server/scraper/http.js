export const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

export class ScrapeError extends Error {
  constructor(message, { status = 502, hint } = {}) {
    super(message);
    this.status = status;
    this.hint = hint;
  }
}

export async function request(url, { timeout = 12000, headers = {}, ...opts } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    return await fetch(url, {
      redirect: 'follow',
      ...opts,
      signal: ctrl.signal,
      headers: { 'user-agent': UA, 'accept-language': 'id-ID,id;q=0.9,en;q=0.8', ...headers },
    });
  } catch (err) {
    throw new ScrapeError(
      err.name === 'AbortError' ? 'Server marketplace terlalu lama merespons.' : `Gagal terhubung ke marketplace.`,
      { hint: 'bookmarklet' },
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function getJson(url, opts) {
  const res = await request(url, { ...opts, headers: { accept: 'application/json', ...opts?.headers } });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ScrapeError(`Marketplace menolak permintaan dari server (HTTP ${res.status}).`, { hint: 'bookmarklet' });
  }
  return { res, data };
}

/** Follow tokopedia.link / shp.ee short links to the real URL. */
export async function resolveShortLink(url) {
  const res = await request(url, { headers: { accept: 'text/html' } });
  return res.url || url;
}
