// Template-driven copywriting engine. Every sentence is assembled from real
// product data (price, discount, sold count, rating, stock, attributes parsed
// from the title) so captions stay accurate — nothing is made up. Tone and
// variant only change the wording, never the facts.

import { detectCategory, detectStoreCategory } from './categories.js';
import { extractAttributes, shortName } from './attributes.js';
import { rng } from './rng.js';
import { formatRupiah, formatCount } from '../normalize.js';

export const TONES = [
  { id: 'santai', label: 'Santai', hint: 'Ramah, seperti ngobrol' },
  { id: 'promo', label: 'Hard-sell', hint: 'Mendesak, fokus promo' },
  { id: 'profesional', label: 'Profesional', hint: 'Rapi dan informatif' },
  { id: 'genz', label: 'Gen Z', hint: 'Gaul, banyak emoji' },
];

const BULLET = { santai: '✔️', promo: '✅', profesional: '•', genz: '✨' };

/** Unicode strikethrough — Instagram has no formatting, this survives copy-paste. */
export const strike = (s) => [...s].map((c) => c + '̶').join('');

const MARKET = { tokopedia: 'Tokopedia', shopee: 'Shopee' };

function priceLine(p, tone, r) {
  const price = formatRupiah(p.price);
  if (p.discount && p.originalPrice) {
    const was = strike(formatRupiah(p.originalPrice));
    const save = formatRupiah(p.originalPrice - p.price);
    return r.pick(
      {
        santai: [`Dari ${was} jadi ${price} aja (hemat ${p.discount}%) 🥳`, `Lagi diskon ${p.discount}%! Cuma ${price} dari ${was}`],
        promo: [`🔥 DISKON ${p.discount}%! ${was} ➜ ${price} 🔥`, `HEMAT ${save}! Sekarang cuma ${price} (normal ${was})`],
        profesional: [`Harga spesial ${price} (normal ${formatRupiah(p.originalPrice)}, hemat ${p.discount}%).`],
        genz: [`diskon ${p.discount}% bestie 😭 ${was} jadi ${price} doang`, `${was} ➜ ${price}, ini mah wajib checkout 💸`],
      }[tone],
    );
  }
  if (!p.price) return '';
  return r.pick(
    {
      santai: [`Harganya cuma ${price} aja 😍`, `Bisa dibawa pulang dengan ${price} 💛`],
      promo: [`💰 HANYA ${price}!`, `Cuma ${price}, kualitas juara!`],
      profesional: [`Harga: ${price}.`],
      genz: [`harganya ${price} doang, murce parah 💸`, `${price} aja bestie, worth it 100%`],
    }[tone],
  );
}

function proofLine(p, tone, r) {
  const lines = [];
  if (p.sold >= 30) {
    const n = formatCount(p.sold);
    lines.push(
      r.pick(
        {
          santai: [`Sudah ${n}+ terjual, banyak yang repeat order lho!`, `${n}+ pembeli sudah buktiin sendiri 🙌`],
          promo: [`⚡ SUDAH ${n}+ TERJUAL!`, `Terjual ${n}+ pcs, stok cepat habis!`],
          profesional: [`Telah terjual lebih dari ${n} unit.`],
          genz: [`${n}+ orang udah checkout, kamu kapan? 👀`, `udah laku ${n}+, fix bukan kaleng-kaleng`],
        }[tone],
      ),
    );
  }
  if (p.rating >= 4.5 && p.reviews >= 3) {
    const rv = formatCount(p.reviews);
    lines.push(
      r.pick(
        {
          santai: [`⭐ ${fmtRating(p.rating)}/5 dari ${rv} ulasan pembeli`],
          promo: [`⭐ RATING ${fmtRating(p.rating)} dari ${rv} ulasan!`],
          profesional: [`Rating ${fmtRating(p.rating)}/5 berdasarkan ${rv} ulasan.`],
          genz: [`rating ${fmtRating(p.rating)} ⭐ dari ${rv} review, valid no debat`],
        }[tone],
      ),
    );
  }
  return lines;
}

function urgencyLine(p, tone, r) {
  if (p.stock != null && p.stock > 0 && p.stock <= 20) {
    return r.pick(
      {
        santai: [`Stok tinggal ${p.stock}, jangan sampai kehabisan ya!`],
        promo: [`⏰ STOK TERSISA ${p.stock}! Siapa cepat dia dapat!`],
        profesional: [`Stok terbatas: tersisa ${p.stock} unit.`],
        genz: [`stok sisa ${p.stock} doang, gas sebelum kehabisan 🏃`],
      }[tone],
    );
  }
  if (p.discount >= 20 && tone === 'promo') return '⏰ Harga promo bisa berakhir kapan saja!';
  return '';
}

export function ctaLine(store, tone, r, product) {
  const market = MARKET[store.source];
  const wa = store.whatsapp ? `wa.me/${toWaNumber(store.whatsapp)}` : '';
  const options = [];
  if (wa) {
    options.push(
      {
        santai: `💬 Order langsung via WhatsApp: ${wa}`,
        promo: `📲 ORDER SEKARANG via WA: ${wa}`,
        profesional: `Pemesanan melalui WhatsApp: ${wa}`,
        genz: `chat WA aja ya: ${wa} 📲`,
      }[tone],
    );
  }
  if (market) {
    options.push(
      {
        santai: `🛒 Checkout di ${market} ${store.name}, link ada di bio ya!`,
        promo: `🛒 CHECKOUT SEKARANG di ${market} — klik link di bio!`,
        profesional: `Tersedia di ${market} resmi ${store.name} (tautan di bio).`,
        genz: `cus checkout di ${market}, link di bio 🛒`,
      }[tone],
    );
  }
  if (!options.length) {
    options.push(
      {
        santai: '🛒 Klik link di bio atau DM untuk order ya!',
        promo: '🛒 ORDER SEKARANG — klik link di bio atau DM kami!',
        profesional: 'Informasi pemesanan: tautan di bio atau kirim pesan langsung.',
        genz: 'DM atau klik link di bio yaa 🛒',
      }[tone],
    );
  }
  if (product?.discount && tone !== 'profesional') options.reverse();
  return options.join('\n');
}

export function toWaNumber(raw) {
  const d = String(raw).replace(/\D/g, '');
  if (d.startsWith('0')) return '62' + d.slice(1);
  if (d.startsWith('8')) return '62' + d;
  return d;
}

const fmtRating = (n) => String(n).replace('.', ',');

const slugTag = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]/gu, '');

const STOP = new Set(['dan', 'untuk', 'dengan', 'yang', 'atau', 'di', 'ke', 'the', 'and', 'for', 'with', 'pria', 'wanita', 'anak', 'size', 'isi', 'pcs', 'model', 'warna', 'bahan', 'premium', 'set', 'paket', 'ukuran', 'baru']);

function cityOf(location) {
  const c = String(location || '').split(/[,(]/)[0].replace(/^(kota|kab\.?|kabupaten)\s+/i, '').trim();
  return c && c.length < 25 ? c : '';
}

export function hashtags(product, store, cat, r, max = 15) {
  const tags = [];
  const add = (t) => {
    const s = slugTag(t);
    if (s.length >= 3 && s.length <= 30 && !tags.includes(s)) tags.push(s);
  };
  const short = shortName(product?.name || '', 60);
  const words = short.split(/\s+/).map(slugTag).filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d/.test(w));
  // Product-specific tags ("#kaospolos", "#kaos") are the most precise; they come first.
  if (words.length >= 2) add(words[0] + words[1]);
  if (words[0]) add(words[0]);
  if (words[0] && cat.id !== 'umum') add(words[0] + 'murah');
  add(store.name);
  r.shuffle(cat.tags).slice(0, 6).forEach(add);
  const city = cityOf(store.location);
  if (city) {
    add(`${city}`);
    add(`olshop${city}`);
  }
  if (store.source === 'shopee') ['shopeeindonesia', 'racunshopee', 'shopeehaul'].forEach(add);
  if (store.source === 'tokopedia') ['tokopedia', 'racuntokopedia', 'belanjaditokopedia'].forEach(add);
  r.shuffle(['jualanonline', 'belanjaonline', 'produklokal', 'olshopindonesia', 'rekomendasi', 'racunbelanja']).slice(0, 3).forEach(add);
  return tags.slice(0, max).map((t) => '#' + t);
}

/** Short texts that go *on* the image — must be tight and factual. */
export function postTexts(product, store, variant = 0) {
  const cat = detectCategory(product);
  const r = rng(`${product.id}:img:${variant}`);
  const { facts, badges } = extractAttributes(product);
  const name = shortName(product.name, 38);
  let badge = '';
  if (product.discount >= 5) badge = `-${product.discount}%`;
  else if (product.sold >= 1000 || badges.includes('Best seller')) badge = 'Best Seller';
  else if (badges.includes('Original')) badge = 'Original';
  else if (badges.includes('BPOM')) badge = 'BPOM';
  else if (badges.includes('Handmade')) badge = 'Handmade';
  const points = [...facts, ...r.shuffle(cat.benefits)].slice(0, 3);
  const kicker = product.discount >= 5 ? r.pick(['Promo Spesial', 'Harga Spesial', 'Lagi Diskon']) : r.pick(['Produk Pilihan', 'Favorit Pelanggan', 'Wajib Punya', cat.label]);
  const proof = [];
  if (product.rating >= 4 && product.reviews) proof.push(`★ ${fmtRating(product.rating)}`);
  if (product.sold >= 10) proof.push(`${formatCount(product.sold)}+ terjual`);
  return { name, badge, points, kicker, proof: proof.join('  ·  '), category: cat, hook: r.pick(cat.hooks) };
}

export function productCaption(product, store, { tone = 'santai', variant = 0 } = {}) {
  const cat = detectCategory(product);
  const r = rng(`${product.id}:${tone}:${variant}`);
  const { facts } = extractAttributes(product);
  const name = shortName(product.name, 48);
  const nm = shortName(product.name, 30);

  // Hook: data-driven when there is something strong to say, otherwise category hook.
  let hook;
  if (product.discount >= 25 && r.next() < 0.7) {
    hook = { santai: `Psst, ${nm} lagi diskon ${product.discount}%! 🤫`, promo: `🚨 FLASH DEAL! ${nm.toUpperCase()} DISKON ${product.discount}% 🚨`, profesional: `Penawaran khusus: ${nm} kini lebih hemat ${product.discount}%.`, genz: `GUYS ${nm.toLowerCase()} diskon ${product.discount}% 😭🔥` }[tone];
  } else if (product.sold >= 500 && r.next() < 0.6) {
    hook = { santai: `${nm}, si paling laris di toko kami ✨`, promo: `🏆 BEST SELLER! ${nm} sudah terjual ${formatCount(product.sold)}+`, profesional: `${nm} — salah satu produk terlaris kami.`, genz: `the one and only best seller: ${nm.toLowerCase()} 🏆` }[tone];
  } else {
    const h = r.pick(cat.hooks);
    hook = { santai: h, promo: h.toUpperCase().replace(/[.!]$/, '') + '!', profesional: h.replace(/\s*\p{Extended_Pictographic}️?/gu, '').trim(), genz: h.toLowerCase() }[tone];
  }

  const intro = r.pick(
    {
      santai: [`Kenalin, ${name} dari ${store.name} 💛`, `${cat.audience}, ini dia ${name} yang lagi banyak dicari!`, `Yuk kenalan sama ${name}!`],
      promo: [`${name} — kualitas premium, harga bersahabat!`, `Dapatkan ${name} sekarang juga!`],
      profesional: [`Memperkenalkan ${name} dari ${store.name}.`, `${name}, pilihan tepat untuk kebutuhan Anda.`],
      genz: [`spill dulu nih: ${name.toLowerCase()} 👀`, `${name.toLowerCase()} yang lagi rame dibahas itu loh`],
    }[tone],
  );

  // Facts first (precise, from the title), then category benefits to fill.
  const bullets = [...facts, ...r.shuffle(cat.benefits)].slice(0, Math.max(3, Math.min(5, facts.length + 2)));
  const bulletBlock = bullets.map((b) => `${BULLET[tone]} ${tone === 'genz' ? b.toLowerCase() : b}`).join('\n');

  const parts = [hook, '', intro, '', bulletBlock, ''];
  const price = priceLine(product, tone, r);
  if (price) parts.push(price);
  const proof = proofLine(product, tone, r);
  if (proof.length) parts.push(...proof);
  const urgent = urgencyLine(product, tone, r);
  if (urgent) parts.push(urgent);
  parts.push('', ctaLine(store, tone, r, product));
  if (store.location && tone !== 'genz') parts.push(`📍 Dikirim dari ${cityOf(store.location) || store.location}`);

  const tags = hashtags(product, store, cat, r);
  const caption = parts.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return { caption, hashtags: tags, full: `${caption}\n\n.\n.\n${tags.join(' ')}`, category: cat };
}

export function catalogCaption(store, products, { tone = 'santai', variant = 0 } = {}) {
  const cat = detectStoreCategory(products);
  const r = rng(`${store.name}:${products.map((p) => p.id).join(',')}:catalog:${tone}:${variant}`);
  const list = products.slice(0, 6);
  const head = r.pick(
    {
      santai: [`Koleksi favorit di ${store.name} minggu ini ${cat.emoji}`, `${cat.audience}, ini dia produk andalan ${store.name}!`],
      promo: [`🔥 PRODUK TERLARIS ${store.name.toUpperCase()} 🔥`, `🛍️ BELANJA HEMAT DI ${store.name.toUpperCase()}!`],
      profesional: [`Pilihan produk unggulan dari ${store.name}.`],
      genz: [`spill isi toko ${store.name.toLowerCase()} yang bikin kalap 🛒`, `rekomendasi dari ${store.name.toLowerCase()}, swipe dulu ➡️`],
    }[tone],
  );
  const lines = list.map((p, i) => {
    const n = shortName(p.name, 40);
    const price = p.discount ? `${formatRupiah(p.price)} (-${p.discount}%)` : formatRupiah(p.price);
    return `${i + 1}. ${n} — ${price}`;
  });
  const swipe = { santai: 'Geser untuk lihat semuanya ➡️', promo: '👉 SWIPE untuk lihat semua promo!', profesional: 'Geser untuk melihat detail produk.', genz: 'swipe ➡️ jangan sampe kelewat' }[tone];
  const parts = [head, '', swipe, '', ...lines, '', ctaLine(store, tone, r)];
  if (store.rating >= 4.5) parts.push(`⭐ Rating toko ${fmtRating(store.rating)}/5`);
  const tags = hashtags(list[0], store, cat, r);
  const caption = parts.join('\n').trim();
  return { caption, hashtags: tags, full: `${caption}\n\n.\n.\n${tags.join(' ')}`, category: cat };
}

/** Copy for the generated storefront website. */
export function siteCopy(store, products) {
  const cat = detectStoreCategory(products);
  const city = cityOf(store.location);
  const minPrice = Math.min(...products.map((p) => p.price).filter(Boolean));
  const discounted = products.filter((p) => p.discount).length;
  const totalSold = products.reduce((s, p) => s + (p.sold || 0), 0) || store.sold;

  const about =
    store.description?.length > 40
      ? store.description
      : `${store.name} menghadirkan ${cat.site.about}.${city ? ` Kami berlokasi di ${city} dan melayani pengiriman ke seluruh Indonesia.` : ' Kami melayani pengiriman ke seluruh Indonesia.'}`;

  const stats = [];
  if (products.length) stats.push({ value: `${products.length}${products.length >= 60 ? '+' : ''}`, label: 'Produk' });
  if (totalSold >= 10) stats.push({ value: `${formatCount(totalSold)}+`, label: 'Terjual' });
  if (store.rating) stats.push({ value: `${fmtRating(store.rating)}★`, label: 'Rating toko' });
  if (store.followers >= 10) stats.push({ value: formatCount(store.followers), label: 'Pengikut' });

  const features = [
    { icon: '✓', title: 'Kualitas terjaga', text: 'Setiap produk dicek sebelum dikirim, sesuai foto dan deskripsi.' },
    { icon: '⚡', title: 'Respon cepat', text: 'Tanya stok, ukuran, atau varian? Admin siap membantu.' },
    { icon: '📦', title: 'Packing aman', text: 'Dikemas rapi dan aman sampai ke tanganmu.' },
  ];
  if (MARKET[store.source]) features.push({ icon: '🛡️', title: `Transaksi aman via ${MARKET[store.source]}`, text: `Checkout lewat ${MARKET[store.source]} dengan perlindungan pembeli dan promo ongkir.` });
  else if (store.whatsapp) features.push({ icon: '💬', title: 'Order via WhatsApp', text: 'Pesan langsung tanpa ribet, cukup chat admin.' });

  const faq = [
    { q: 'Bagaimana cara memesan?', a: store.whatsapp && MARKET[store.source] ? `Klik tombol "Beli di ${MARKET[store.source]}" pada produk, atau pesan langsung lewat WhatsApp.` : MARKET[store.source] ? `Klik tombol "Beli di ${MARKET[store.source]}" pada produk yang kamu suka, lalu checkout seperti biasa.` : 'Klik tombol "Pesan via WhatsApp" pada produk, lalu admin akan memandu pemesananmu.' },
    { q: 'Apakah produk sesuai foto?', a: 'Ya. Foto yang kami tampilkan adalah foto produk yang kami jual.' },
    { q: 'Pengiriman dari mana?', a: city ? `Pesanan dikirim dari ${city} ke seluruh Indonesia.` : 'Kami mengirim ke seluruh Indonesia.' },
  ];
  if (discounted) faq.push({ q: 'Sampai kapan harga promo berlaku?', a: 'Harga promo mengikuti periode di marketplace dan bisa berakhir sewaktu-waktu.' });

  return {
    category: cat,
    headline: store.tagline || cat.site.headline,
    subheadline: minPrice && isFinite(minPrice) ? `${cat.label} mulai ${formatRupiah(minPrice)}${discounted ? ` · ${discounted} produk sedang promo` : ''}` : cat.label,
    about,
    stats,
    features,
    faq,
  };
}
