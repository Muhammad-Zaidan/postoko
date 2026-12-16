// Generic extractor: JSON-LD, OpenGraph and meta tags. Works for most product
// pages (Tokopedia PDP ships JSON-LD) and as a last resort for any web shop.
import { request, ScrapeError } from './http.js';

export async function fetchHtml(url) {
  const res = await request(url, { headers: { accept: 'text/html,application/xhtml+xml' } });
  if (!res.ok) {
    throw new ScrapeError(`Halaman tidak bisa dibuka (HTTP ${res.status}).`, {
      status: res.status === 404 ? 404 : 502,
      hint: 'bookmarklet',
    });
  }
  return { html: await res.text(), finalUrl: res.url || url };
}

const esc = (k) => k.replace(/[.:]/g, '\\$&');

export function meta(html, key) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name|itemprop)=["']${esc(key)}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name|itemprop)=["']${esc(key)}["']`,
    'i',
  );
  const m = html.match(re);
  return m ? decode(m[1] ?? m[2]) : '';
}

export function jsonLd(html) {
  const out = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  const flat = (d) => (Array.isArray(d) ? d.flatMap(flat) : d && d['@graph'] ? flat(d['@graph']) : [d]);
  while ((m = re.exec(html))) {
    try {
      out.push(...flat(JSON.parse(m[1].trim())));
    } catch {
      /* broken JSON-LD is common, skip */
    }
  }
  return out.filter(Boolean);
}

const typeIs = (d, t) => [].concat(d['@type'] || []).some((x) => String(x).toLowerCase() === t);

export function productFromLd(d, pageUrl) {
  const offer = [].concat(d.offers || [])[0] || {};
  const img = [].concat(d.image || []).map((i) => (typeof i === 'string' ? i : i?.url)).filter(Boolean);
  return {
    name: decode(d.name || ''),
    description: decode(d.description || ''),
    image: img[0],
    images: img,
    price: offer.price ?? offer.lowPrice,
    url: d.url || offer.url || pageUrl,
    rating: d.aggregateRating?.ratingValue,
    reviews: d.aggregateRating?.reviewCount ?? d.aggregateRating?.ratingCount,
    category: typeof d.category === 'string' ? d.category.split('>').pop().trim() : '',
  };
}

export function extractGeneric(html, url) {
  const ld = jsonLd(html);
  const products = [];
  for (const d of ld) {
    if (typeIs(d, 'product')) products.push(productFromLd(d, url));
    if (typeIs(d, 'itemlist')) {
      for (const el of [].concat(d.itemListElement || [])) {
        const item = el.item || el;
        if (item && typeIs(item, 'product')) products.push(productFromLd(item, item.url || url));
      }
    }
  }
  const org = ld.find((d) => typeIs(d, 'organization') || typeIs(d, 'store') || typeIs(d, 'onlinestore'));
  const title = meta(html, 'og:title') || decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '');
  if (!products.length && /product/i.test(meta(html, 'og:type'))) {
    products.push({
      name: title,
      description: meta(html, 'og:description') || meta(html, 'description'),
      image: meta(html, 'og:image'),
      price: meta(html, 'product:price:amount') || meta(html, 'og:price:amount') || meta(html, 'price'),
      url,
    });
  }
  return {
    name: org?.name || meta(html, 'og:site_name') || title.split(/\s[|\-–]\s/)[0].trim(),
    description: org?.description || meta(html, 'og:description') || meta(html, 'description'),
    avatar: (typeof org?.logo === 'string' ? org.logo : org?.logo?.url) || '',
    products,
  };
}

function decode(s = '') {
  return String(s)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}
