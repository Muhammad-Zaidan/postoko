// Pulls concrete, verifiable facts out of marketplace product titles, which in
// Indonesia are keyword-stuffed ("Kaos Polos Cotton Combed 30s Pria Wanita
// Murah COD"). Captions then quote these facts instead of inventing claims.

const MATERIALS = [
  [/cotton combed (\d+s)/i, (m) => `Cotton combed ${m[1]}`],
  [/\b(katun|cotton)\b/i, () => 'Bahan katun'],
  [/\blinen\b/i, () => 'Bahan linen'],
  [/\brayon\b/i, () => 'Bahan rayon'],
  [/\b(ceruty|cerutty)\b/i, () => 'Bahan ceruty'],
  [/\b(voal|voile)\b/i, () => 'Bahan voal'],
  [/\b(wolfis|wolfice)\b/i, () => 'Bahan wolfis'],
  [/\bdenim\b/i, () => 'Bahan denim'],
  [/\bfleece\b/i, () => 'Bahan fleece hangat'],
  [/\b(satin|silk|sutra)\b/i, () => 'Bahan satin lembut'],
  [/\b(kulit asli|genuine leather)\b/i, () => 'Kulit asli'],
  [/\b(kulit sintetis|pu leather|synthetic leather)\b/i, () => 'Kulit sintetis'],
  [/\b(canvas|kanvas)\b/i, () => 'Bahan kanvas'],
  [/\bstainless( steel)?\b/i, () => 'Stainless steel'],
  [/\btitanium\b/i, () => 'Material titanium'],
  [/\b(keramik|ceramic)\b/i, () => 'Material keramik'],
  [/\bbpa ?free\b/i, () => 'BPA free'],
  [/\b(silikon|silicone)\b/i, () => 'Bahan silikon'],
  [/\bkayu jati\b/i, () => 'Kayu jati'],
];

const COLORS = ['hitam', 'putih', 'abu', 'navy', 'merah', 'maroon', 'biru', 'hijau', 'army', 'sage', 'mint', 'kuning', 'mustard', 'oranye', 'orange', 'pink', 'ungu', 'lilac', 'lavender', 'coklat', 'cokelat', 'mocca', 'mocha', 'cream', 'krem', 'beige', 'nude', 'khaki', 'tosca', 'gold', 'silver'];

const BADGES = [
  [/\b(100% )?(original|ori)\b/i, 'Original'],
  [/\bbpom\b/i, 'BPOM'],
  [/\bhalal\b/i, 'Halal'],
  [/\bsni\b/i, 'SNI'],
  [/\bhandmade\b/i, 'Handmade'],
  [/\bimport\b/i, 'Import'],
  [/\bpremium\b/i, 'Premium'],
  [/\bready( stock)?\b/i, 'Ready stock'],
  [/\bcod\b/i, 'Bisa COD'],
  [/\bofficial\b/i, 'Official'],
  [/\b(best ?seller|terlaris)\b/i, 'Best seller'],
  [/\bviral\b/i, 'Viral'],
  [/\blimited( edition)?\b/i, 'Limited'],
  [/\b(waterproof|anti ?air)\b/i, 'Tahan air'],
];

const COLOR_RUN = new RegExp(`\\b(?:(?:${COLORS.join('|')})\\b[\\s,/&]*){2,}`, 'gi');

// Words that only exist in titles for search ranking — removed for display.
const NOISE = /\b(murah|termurah|promo|diskon|sale|bisa cod|cod|ready stock|ready|free ongkir|gratis ongkir|best ?seller|terlaris|viral|hits|kekinian|terbaru|new|original|ori|grosir|bayar ditempat|cuci gudang|flash sale|realpict|real pict|big ?sale|bonus)\b|100%/gi;

export function shortName(name, maxLen = 42) {
  const original = String(name || '').trim();
  let s = original
    .replace(/[[(【{][^\])】}]*[\])】}]/g, ' ') // [PROMO] (COD) 【NEW】
    .replace(/[|•★☆✨🔥⚡]+/gu, ' - ')
    .split(/\s[-–|/]\s|,/)[0]
    .replace(NOISE, ' ')
    // size runs ("S M L XL") and colour runs are listed as facts, not in the name
    .replace(/\b(?:(?:XXS|XS|S|M|L|XL|XXL|XXXL|[2-5]XL)\b[\s,/]*){2,}/g, ' ')
    .replace(COLOR_RUN, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–]+|[\s\-–]+$/g, '')
    .trim();
  if (s.length < 3) s = original;
  const letters = s.replace(/[^\p{L}]/gu, '');
  if (letters.length > 3 && letters.replace(/[^\p{Lu}]/gu, '').length / letters.length > 0.8) {
    s = s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, sp, c) => sp + c.toUpperCase());
  }
  if (s.length <= maxLen) return s;
  let out = '';
  for (const w of s.split(' ')) {
    if ((out + ' ' + w).trim().length > maxLen) break;
    out = (out + ' ' + w).trim();
  }
  return out || s.slice(0, maxLen);
}

export function extractAttributes(product) {
  const name = product.name || '';
  const text = `${name} ${(product.description || '').slice(0, 600)}`;
  const facts = [];

  for (const [re, fmt] of MATERIALS) {
    const m = text.match(re);
    if (m) {
      facts.push(fmt(m));
      break;
    }
  }

  const sizes = [...new Set(name.match(/\b(XXS|XS|S|M|L|XL|XXL|XXXL|[2-5]XL)\b/g) || [])];
  const sizeRange = name.match(/\b(?:size|ukuran|uk)\.?\s*(\d{2})\s*[-–]\s*(\d{2})\b/i);
  if (sizes.length >= 2) facts.push(`Ukuran ${sizes.join(', ')}`);
  else if (sizeRange) facts.push(`Ukuran ${sizeRange[1]}–${sizeRange[2]}`);
  else if (/\b(all ?size|free ?size)\b/i.test(name)) facts.push('All size');
  else if (/\b(jumbo|big ?size|oversize)\b/i.test(name)) facts.push('Tersedia ukuran jumbo');

  const qty = name.match(/\b(?:isi|paket|set|pack)\s*(\d{1,3})\b|\b(\d{1,3})\s*(?:pcs|pc|biji|buah|lembar|pasang)\b/i);
  if (qty) facts.push(`Isi ${qty[1] || qty[2]} pcs`);
  const inOne = name.match(/\b(\d{1,2})\s*in\s*1\b/i);
  if (inOne) facts.push(`${inOne[1]} in 1, lebih praktis`);

  const cap = name.match(/\b(\d+(?:[.,]\d+)?)\s*(ml|liter|ltr|gr|gram|kg|mah|watt|gb|tb|inch)\b/i);
  if (cap) {
    const unit = cap[2].toLowerCase();
    const label = { ml: 'ml', liter: 'liter', ltr: 'liter', gr: 'gr', gram: 'gr', kg: 'kg', mah: 'mAh', watt: 'W', gb: 'GB', tb: 'TB', inch: 'inch' }[unit];
    const kind = label === 'mAh' ? 'Kapasitas' : label === 'W' ? 'Daya' : label === 'GB' || label === 'TB' ? 'Memori' : label === 'inch' ? 'Ukuran' : label === 'kg' || label === 'gr' ? 'Berat' : 'Isi';
    facts.push(`${kind} ${cap[1].replace('.', ',')} ${label}`);
  }

  const lower = name.toLowerCase();
  const colors = COLORS.filter((c) => new RegExp(`\\b${c}\\b`).test(lower));
  const nWarna = name.match(/\b(\d+)\s*warna\b/i);
  if (colors.length >= 2) facts.push(`Pilihan warna ${colors.slice(0, 4).join(', ')}`);
  else if (nWarna) facts.push(`${nWarna[1]} pilihan warna`);

  const warranty = name.match(/garansi\s*(resmi)?\s*(\d+\s*(?:bulan|tahun|hari))?/i);
  if (warranty) facts.push(`Garansi${warranty[1] ? ' resmi' : ''}${warranty[2] ? ' ' + warranty[2].toLowerCase() : ''}`);

  if (/\bunisex\b|pria\s*(dan|&|\/)?\s*wanita|cowok\s*(dan|&|\/)?\s*cewek/i.test(name)) {
    facts.push('Unisex, cocok untuk pria & wanita');
  }

  const badges = BADGES.filter(([re]) => re.test(name)).map(([, b]) => b);
  if (badges.includes('BPOM')) facts.push('Sudah terdaftar BPOM');
  if (badges.includes('Halal')) facts.push('Bersertifikat halal');
  if (badges.includes('SNI')) facts.push('Berstandar SNI');
  if (badges.includes('Original')) facts.push('100% original');
  if (badges.includes('Handmade')) facts.push('Handmade, dibuat dengan teliti');

  return { facts: [...new Set(facts)].slice(0, 5), badges };
}
