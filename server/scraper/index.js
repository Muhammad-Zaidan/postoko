import { detectSource, normalizeStore } from '../../src/lib/normalize.js';
import { ScrapeError, resolveShortLink } from './http.js';
import { fetchHtml, extractGeneric } from './html.js';
import { scrapeTokopediaShop, scrapeTokopediaProduct } from './tokopedia.js';
import { scrapeShopeeShop, scrapeShopeeProduct } from './shopee.js';

export { ScrapeError };

export async function scrape(input, opts = {}) {
  let target = detectSource(String(input || '').trim());
  if (!target) throw new ScrapeError('Link tidak dikenali. Tempel link toko atau produk Tokopedia/Shopee.', { status: 400 });
  if (target.kind === 'short') {
    target = detectSource(await resolveShortLink(target.url));
    if (!target || target.kind === 'short') throw new ScrapeError('Short link tidak bisa dibuka.', { status: 400 });
  }

  let raw;
  if (target.source === 'tokopedia') {
    raw = target.kind === 'product'
      ? await scrapeTokopediaProduct(target.url, target.shop)
      : await scrapeTokopediaShop(target.shop, opts);
  } else if (target.source === 'shopee') {
    raw = target.kind === 'product' ? await scrapeShopeeProduct(target) : await scrapeShopeeShop(target, opts);
  } else {
    const { html, finalUrl } = await fetchHtml(target.url);
    raw = { source: 'web', url: finalUrl, ...extractGeneric(html, finalUrl) };
  }
  const store = normalizeStore(raw);
  if (!store.products.length) {
    throw new ScrapeError('Toko ditemukan tapi tidak ada produk yang bisa dibaca.', { status: 422, hint: 'bookmarklet' });
  }
  return store;
}
