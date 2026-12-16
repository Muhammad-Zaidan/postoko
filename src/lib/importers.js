import { normalizeStore, parsePrice } from './normalize.js';

// Header aliases — Indonesian and English, as exported by seller centers and spreadsheets.
const FIELDS = {
  name: ['nama', 'nama produk', 'produk', 'name', 'product', 'product name', 'judul', 'title'],
  price: ['harga', 'harga jual', 'price', 'harga diskon', 'sale price'],
  originalPrice: ['harga coret', 'harga asli', 'harga normal', 'original price', 'harga awal', 'compare price'],
  image: ['gambar', 'foto', 'image', 'image url', 'url gambar', 'foto produk', 'photo'],
  url: ['link', 'url', 'link produk', 'product url', 'tautan'],
  sold: ['terjual', 'sold', 'penjualan'],
  rating: ['rating', 'bintang'],
  reviews: ['ulasan', 'reviews', 'review'],
  stock: ['stok', 'stock'],
  description: ['deskripsi', 'description', 'keterangan'],
  category: ['kategori', 'category'],
};

function splitRow(line, sep) {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q = !q;
    } else if (c === sep && !q) {
      out.push(cur);
      cur = '';
    } else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/** Split CSV text into rows, keeping newlines that sit inside quoted cells. */
function rows(text) {
  const out = [];
  let cur = '';
  let q = false;
  for (const ch of text.replace(/\r\n?/g, '\n')) {
    if (ch === '"') q = !q;
    if (ch === '\n' && !q) {
      if (cur.trim()) out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

export function parseTable(text) {
  const lines = rows(text);
  if (lines.length < 2) return null;
  const sep = [',', '\t', ';'].sort((a, b) => lines[0].split(b).length - lines[0].split(a).length)[0];
  const header = splitRow(lines[0], sep).map((h) => h.toLowerCase().replace(/[*_]/g, ' ').replace(/\s+/g, ' ').trim());
  const map = {};
  for (const [field, aliases] of Object.entries(FIELDS)) {
    const idx = header.findIndex((h) => aliases.includes(h));
    if (idx >= 0) map[field] = idx;
  }
  if (map.name == null || map.price == null) return null;
  return lines.slice(1).map((l) => {
    const cells = splitRow(l, sep);
    const p = {};
    for (const [field, idx] of Object.entries(map)) p[field] = cells[idx] ?? '';
    return p;
  }).filter((p) => p.name);
}

/** "Nama produk - Rp45.000 - https://foto" (one per line), forgiving about order. */
export function parseLines(text) {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const urls = line.match(/https?:\/\/\S+/g) || [];
      const image = urls.find((u) => /\.(jpe?g|png|webp|gif)(\?|$)|susercontent|images\.tokopedia|img/i.test(u)) || '';
      const url = urls.find((u) => u !== image) || '';
      const prices = line.match(/Rp\s?[\d.,]+(?:\s?(?:rb|jt))?/gi) || [];
      const name = line
        .replace(/https?:\/\/\S+/g, '')
        .replace(/Rp\s?[\d.,]+(?:\s?(?:rb|jt))?/gi, '')
        .replace(/\s*[-|;,]\s*(?=[-|;,]|$)/g, '')
        .replace(/\s+[-|;]\s*$/, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      const nums = prices.map(parsePrice);
      return {
        name,
        price: nums.length > 1 ? Math.min(...nums) : nums[0] || 0,
        originalPrice: nums.length > 1 ? Math.max(...nums) : 0,
        image,
        url,
      };
    })
    .filter((p) => p.name && p.price);
}

/** Accepts bookmarklet JSON, a CSV/TSV table, or simple lines. */
export function importText(text, base = {}) {
  const t = String(text || '').trim();
  if (!t) throw new Error('Belum ada data yang ditempel.');
  if (t.startsWith('{') || t.startsWith('[')) {
    let data;
    try {
      data = JSON.parse(t);
    } catch {
      throw new Error('Format JSON tidak valid.');
    }
    const store = Array.isArray(data) ? { ...base, products: data } : { ...base, ...data };
    return normalizeStore(store);
  }
  const products = parseTable(t) || parseLines(t);
  if (!products.length) {
    throw new Error('Tidak ada produk yang terbaca. Pastikan tiap baris berisi nama dan harga (contoh: "Kaos Polos - Rp45.000").');
  }
  return normalizeStore({ ...base, products });
}
