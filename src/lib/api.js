import { normalizeStore } from './normalize.js';

// Whether the /api serverless functions are deployed next to this page
// (Vercel or `npm run dev`). On static hosting (GitHub Pages, Netlify drop)
// they are not, and the app falls back to the bookmarklet + manual import.
let backendProbe;
export function hasBackend() {
  backendProbe ??= fetch('./api/scrape', { method: 'GET' })
    .then(async (r) => r.status === 400 && (r.headers.get('content-type') || '').includes('json'))
    .catch(() => false);
  return backendProbe;
}

export class ImportError extends Error {
  constructor(message, hint) {
    super(message);
    this.hint = hint;
  }
}

export async function fetchStore(url) {
  if (!(await hasBackend())) {
    throw new ImportError('Pengambilan otomatis butuh server (deploy ke Vercel). Pakai bookmarklet di bawah — hasilnya sama dan gratis.', 'nobackend');
  }
  let res;
  try {
    res = await fetch(`./api/scrape?url=${encodeURIComponent(url)}`);
  } catch {
    throw new ImportError('Tidak bisa menghubungi server. Periksa koneksi internet kamu.', 'network');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ImportError(data.error || `Gagal mengambil data (HTTP ${res.status}).`, data.hint);
  return normalizeStore(data);
}

const MARKET_IMG = /(^|\.)(tokopedia\.net|tokopedia\.com|susercontent\.com|shopee\.co\.id)$/i;
let backendKnown = false;
hasBackend().then((ok) => (backendKnown = ok));

/**
 * CORS-safe, resized image URL. wsrv.nl is a free open-source image CDN that
 * resizes and serves WebP — product photos load fast and can be exported
 * to PNG without tainting the canvas.
 */
export function imgSrc(url, width = 1080) {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;
  try {
    const u = new URL(url);
    if (backendKnown && MARKET_IMG.test(u.hostname)) return `./api/img?url=${encodeURIComponent(url)}`;
  } catch {
    return url;
  }
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&we&output=webp&q=85`;
}

/** Fallback chain used by <img onError>: proxy → other proxy → original. */
export function nextImgSrc(current, original) {
  if (!original || current === original) return null;
  if (current.startsWith('./api/img')) return `https://wsrv.nl/?url=${encodeURIComponent(original)}&w=1080&output=webp`;
  return original;
}
