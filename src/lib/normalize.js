// Shared by the browser app, the serverless scraper and the bookmarklet import.
// Every source is reduced to the same Store / Product shape so the rest of the
// app never has to care where the data came from.

/** "Rp1.250.000" | "Rp 15,5rb" | 1250000 -> 1250000 */
export function parsePrice(value) {
  if (value == null || value === '') return 0;
  if (typeof value === 'number') return Math.round(value);
  const s = String(value).toLowerCase().replace(/rp|idr|\s/g, '');
  const m = s.match(/([\d.,]+)\s*(rb|ribu|k|jt|juta)?/);
  if (!m) return 0;
  let num = m[1];
  const unit = m[2];
  if (unit) {
    // "15,5rb" -> 15.5 * 1000
    const n = parseFloat(num.replace(/\./g, '').replace(',', '.'));
    const mult = unit === 'jt' || unit === 'juta' ? 1e6 : 1e3;
    return Math.round(n * mult);
  }
  // Indonesian format uses "." as thousands separator and "," for decimals.
  // A lone "." followed by 1-2 digits is a decimal point ("99.5" from JSON-LD).
  if (/^\d+\.\d{1,2}$/.test(num)) return Math.round(parseFloat(num));
  num = num.replace(/\./g, '').replace(/,\d{1,2}$/, '').replace(/,/g, '');
  return parseInt(num, 10) || 0;
}

/** "1,2rb terjual" | "10RB+" | "250+" -> 1200 / 10000 / 250 */
export function parseCount(value) {
  if (value == null || value === '') return 0;
  if (typeof value === 'number') return Math.round(value);
  const s = String(value).toLowerCase().replace(/\s/g, '');
  const m = s.match(/([\d.,]+)(rb|ribu|k|jt|juta)?/);
  if (!m) return 0;
  const unit = m[2];
  if (unit) {
    const n = parseFloat(m[1].replace(',', '.'));
    return Math.round(n * (unit === 'jt' || unit === 'juta' ? 1e6 : 1e3));
  }
  return parseInt(m[1].replace(/[.,]/g, ''), 10) || 0;
}

export function detectSource(input) {
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
  if (!url.hostname.includes('.')) return null;
  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  if (host === 'tokopedia.link') return { source: 'tokopedia', kind: 'short', url: url.href };
  if (host === 'tokopedia.com') {
    if (!parts.length) return null;
    const reserved = ['search', 'p', 'discovery', 'promo', 'help', 'cart', 'find', 'top-up', 'login'];
    if (reserved.includes(parts[0])) return null;
    const shopTabs = ['etalase', 'product', 'review', 'info', 'feed', 'campaign', 'note'];
    return {
      source: 'tokopedia',
      kind: parts.length >= 2 && !shopTabs.includes(parts[1]) ? 'product' : 'shop',
      shop: parts[0],
      slug: parts[1] || null,
      url: url.href,
    };
  }
  if (host === 'shp.ee' || host === 'id.shp.ee' || host === 's.shopee.co.id') {
    return { source: 'shopee', kind: 'short', url: url.href };
  }
  if (host === 'shopee.co.id') {
    // product: /Nama-Produk-i.<shopid>.<itemid>  or /product/<shopid>/<itemid>
    const item = url.pathname.match(/-i\.(\d+)\.(\d+)/) || url.pathname.match(/\/product\/(\d+)\/(\d+)/);
    if (item) return { source: 'shopee', kind: 'product', shopId: item[1], itemId: item[2], url: url.href };
    const shopNum = url.pathname.match(/^\/shop\/(\d+)/);
    if (shopNum) return { source: 'shopee', kind: 'shop', shopId: shopNum[1], url: url.href };
    if (!parts.length || ['search', 'mall', 'cart', 'flash_sale', 'buyer'].includes(parts[0])) return null;
    return { source: 'shopee', kind: 'shop', username: parts[0], url: url.href };
  }
  return { source: 'web', kind: 'page', url: url.href };
}

let uid = 0;
const nextId = () => `p${Date.now().toString(36)}${(uid++).toString(36)}`;

export function normalizeProduct(p = {}) {
  const price = parsePrice(p.price);
  let originalPrice = parsePrice(p.originalPrice);
  if (originalPrice <= price) originalPrice = 0;
  let discount = Math.round(Number(p.discount) || 0);
  if (!originalPrice) discount = 0;
  else if (!discount) discount = Math.round((1 - price / originalPrice) * 100);
  const images = [...new Set([p.image, ...(p.images || [])].filter(Boolean).map(fixUrl))];
  return {
    id: String(p.id || nextId()),
    name: cleanText(p.name) || 'Produk tanpa nama',
    price,
    originalPrice,
    discount: discount > 0 && discount < 100 ? discount : 0,
    image: images[0] || '',
    images,
    url: p.url ? fixUrl(p.url) : '',
    rating: clampRating(p.rating),
    reviews: parseCount(p.reviews),
    sold: parseCount(p.sold),
    stock: p.stock == null || p.stock === '' ? null : parseCount(p.stock),
    description: cleanText(p.description || '', true).slice(0, 2000),
    category: p.category ? cleanText(p.category) : '',
  };
}

export function normalizeStore(s = {}) {
  const products = (s.products || []).filter((p) => p && p.name).map(normalizeProduct);
  const seen = new Set();
  const unique = products.filter((p) => {
    const k = (p.url ? p.url.split('?')[0] : p.name).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return {
    source: s.source || 'manual',
    url: s.url || '',
    name: cleanText(s.name) || 'Toko Saya',
    username: s.username || '',
    tagline: cleanText(s.tagline || ''),
    description: cleanText(s.description || '', true).slice(0, 1500),
    avatar: s.avatar ? fixUrl(s.avatar) : '',
    cover: s.cover ? fixUrl(s.cover) : '',
    location: cleanText(s.location || ''),
    rating: clampRating(s.rating),
    followers: parseCount(s.followers),
    sold: parseCount(s.sold),
    whatsapp: s.whatsapp || '',
    instagram: s.instagram || '',
    products: unique,
  };
}

function clampRating(r) {
  const n = parseFloat(String(r ?? '').replace(',', '.'));
  if (!n || n < 0) return 0;
  return Math.min(5, Math.round(n * 10) / 10);
}

function fixUrl(u) {
  const s = String(u).trim();
  return s.startsWith('//') ? `https:${s}` : s;
}

function cleanText(t, multiline = false) {
  if (!t) return '';
  let s = String(t)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'");
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim();
}

export function formatRupiah(n) {
  if (!n) return 'Rp0';
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function formatShortRupiah(n) {
  if (n >= 1e6) return `${trim1(n / 1e6)}jt`;
  if (n >= 1e3) return `${trim1(n / 1e3)}rb`;
  return String(n);
}

export function formatCount(n) {
  if (n >= 1e6) return `${trim1(n / 1e6)}jt`;
  if (n >= 1e3) return `${trim1(n / 1e3)}rb`;
  return String(n);
}

const trim1 = (x) => (Math.floor(x * 10) / 10).toString().replace('.', ',');
