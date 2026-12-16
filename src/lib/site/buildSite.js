// Generates a complete, self-contained storefront as ONE html file: inline CSS,
// ~3 KB of vanilla JS, server-rendered product cards (SEO + works without JS),
// JSON-LD for Google, OpenGraph for link previews. Upload it anywhere.

import { getSiteTheme } from './themes.js';
import { siteCopy, toWaNumber } from '../copy/captions.js';
import { detectCategory } from '../copy/categories.js';
import { extractAttributes, shortName } from '../copy/attributes.js';
import { formatRupiah, formatCount } from '../normalize.js';
import { onColor } from '../palette.js';

const MARKET = { tokopedia: 'Tokopedia', shopee: 'Shopee' };

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const safeUrl = (u) => (/^(https?:|data:image\/)/i.test(String(u || '')) ? String(u) : '');

function siteImg(url, w, optimize) {
  const u = safeUrl(url);
  if (!u || !optimize || u.startsWith('data:')) return u;
  return `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=${w}&output=webp&q=82`;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join('')}`;
}

export function buildSite(store, products, opts = {}) {
  const theme = getSiteTheme(opts.theme);
  const accent = /^#[0-9a-f]{6}$/i.test(opts.accent || '') ? opts.accent : theme.accent;
  const optimize = opts.optimizeImages !== false;
  const copy = siteCopy(store, products);
  const market = MARKET[store.source];
  const wa = store.whatsapp ? toWaNumber(store.whatsapp) : '';
  const ig = String(store.instagram || '').replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '');
  const year = new Date().getFullYear();
  const headline = opts.headline || copy.headline;
  const about = opts.about || copy.about;

  const items = products.map((p, i) => {
    const cat = detectCategory(p);
    return {
      id: String(p.id).replace(/[^\w-]/g, '') || `p${i}`,
      i,
      name: p.name,
      short: shortName(p.name, 70),
      price: p.price,
      orig: p.originalPrice,
      disc: p.discount,
      img: siteImg(p.image, 640, optimize),
      big: [...new Set([p.image, ...(p.images || [])])].filter(Boolean).slice(0, 6).map((u) => siteImg(u, 1200, optimize)),
      url: safeUrl(p.url),
      rating: p.rating,
      reviews: p.reviews,
      sold: p.sold,
      stock: p.stock,
      facts: extractAttributes(p).facts,
      desc: p.description,
      cat: cat.label,
    };
  });
  const cats = [...new Set(items.map((p) => p.cat))];
  const best = [...items].sort((a, b) => b.sold - a.sold)[0];
  const heroImgs = [...items].sort((a, b) => b.sold - a.sold).filter((p) => p.img).slice(0, 3);
  const ogImage = safeUrl(store.cover) || heroImgs[0]?.big[0] || safeUrl(store.avatar);
  const primaryCta = wa
    ? { href: `https://wa.me/${wa}?text=${encodeURIComponent(`Halo ${store.name}, saya mau tanya produk.`)}`, label: 'Chat WhatsApp' }
    : store.url && market
      ? { href: safeUrl(store.url), label: `Kunjungi ${market}` }
      : { href: '#produk', label: 'Lihat Produk' };

  const card = (p) => `
<article class="card" data-id="${esc(p.id)}" data-i="${p.i}" data-price="${p.price}" data-sold="${p.sold}" data-disc="${p.disc}" data-cat="${esc(p.cat)}" data-name="${esc(p.name.toLowerCase())}">
  <button class="card-btn" type="button" aria-label="Lihat ${esc(p.short)}">
    <div class="thumb">${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.short)}" loading="lazy" decoding="async" width="640" height="640">` : '<div class="noimg">🛍️</div>'}
      ${p.disc ? `<span class="badge">-${p.disc}%</span>` : best && p.id === best.id && p.sold >= 10 ? '<span class="badge alt">Terlaris</span>' : ''}
    </div>
    <div class="info">
      <h3>${esc(p.short)}</h3>
      <div class="price">${formatRupiah(p.price)}${p.orig ? ` <s>${formatRupiah(p.orig)}</s>` : ''}</div>
      <div class="meta">${[p.rating ? `★ ${String(p.rating).replace('.', ',')}` : '', p.sold ? `${formatCount(p.sold)}+ terjual` : ''].filter(Boolean).join(' · ')}</div>
    </div>
  </button>
</article>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Store',
        name: store.name,
        description: about,
        url: opts.siteUrl || undefined,
        image: ogImage || undefined,
        address: store.location ? { '@type': 'PostalAddress', addressLocality: store.location, addressCountry: 'ID' } : undefined,
        aggregateRating: store.rating && store.followers ? { '@type': 'AggregateRating', ratingValue: store.rating, bestRating: 5, ratingCount: Math.max(1, items.reduce((s, p) => s + (p.reviews || 0), 0)) } : undefined,
      },
      {
        '@type': 'ItemList',
        itemListElement: items.slice(0, 50).map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: p.name,
            image: p.big[0] || undefined,
            description: p.desc || undefined,
            offers: { '@type': 'Offer', price: p.price, priceCurrency: 'IDR', availability: p.stock === 0 ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', url: p.url || undefined },
            aggregateRating: p.rating && p.reviews ? { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews } : undefined,
          },
        })),
      },
    ],
  };

  const data = { store: { name: store.name, wa, market, url: safeUrl(store.url) }, items: items.map(({ i, ...rest }) => rest) };
  const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  const t = theme.vars;
  const accentText = onColor(accent);
  const description = `${store.name} — ${copy.subheadline}. ${about}`.slice(0, 158);
  const initial = esc((store.name || '?').trim()[0]?.toUpperCase() || '?');

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(store.name)} — ${esc(headline)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="${esc(t.bg)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(store.name)}">
<meta property="og:description" content="${esc(description)}">
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="${accent}"/><text x="50" y="68" font-size="56" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" fill="${accentText}">${initial}</text></svg>`)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${theme.fonts.google}&display=swap" rel="stylesheet">
${optimize ? '<link rel="preconnect" href="https://wsrv.nl">' : ''}
<script type="application/ld+json">${json(jsonLd)}</script>
<style>
:root{--bg:${t.bg};--surface:${t.surface};--card:${t.card};--text:${t.text};--muted:${t.muted};--border:${t.border};--r:${t.radius};--accent:${accent};--accent-2:${shade(accent, theme.dark ? 0.08 : -0.08)};--on-accent:${accentText};--head:'${theme.fonts.head}',system-ui,sans-serif;--body:'${theme.fonts.body}',system-ui,sans-serif}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--text);font:400 16px/1.6 var(--body);-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}
a{color:inherit}
button{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:var(--head);line-height:1.15;letter-spacing:-.01em}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 22px;border-radius:calc(var(--r) * .7 + 6px);font-weight:700;text-decoration:none;border:1.5px solid transparent;cursor:pointer;transition:transform .15s,background .15s,box-shadow .15s;white-space:nowrap}
.btn:hover{transform:translateY(-1px)}
.btn-primary{background:var(--accent);color:var(--on-accent);box-shadow:0 8px 24px -10px var(--accent)}
.btn-primary:hover{background:var(--accent-2)}
.btn-ghost{border-color:var(--border);background:var(--card)}
.btn-wa{background:#25d366;color:#fff}
header.top{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:saturate(1.6) blur(14px);-webkit-backdrop-filter:saturate(1.6) blur(14px);border-bottom:1px solid var(--border)}
.top .wrap{display:flex;align-items:center;gap:16px;height:66px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;font-family:var(--head);font-size:18px;min-width:0}
.brand span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.logo{width:38px;height:38px;border-radius:12px;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-weight:800;flex:none;overflow:hidden}
.logo img{width:100%;height:100%;object-fit:cover}
nav.links{margin-left:auto;display:flex;gap:22px;font-weight:600;font-size:15px}
nav.links a{text-decoration:none;color:var(--muted)}
nav.links a:hover{color:var(--text)}
.top .btn{padding:9px 16px;font-size:14px}
@media(max-width:760px){nav.links{display:none}.top .btn{margin-left:auto}}
.hero{background:${t.heroBg};padding:64px 0 56px;overflow:hidden}
.hero .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:48px;align-items:center}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);padding:6px 12px;border-radius:99px;margin-bottom:18px}
.hero h1{font-size:clamp(34px,5.2vw,58px);font-weight:800;margin-bottom:16px}
.hero p.sub{font-size:18px;color:var(--muted);margin-bottom:28px;max-width:34em}
.cta-row{display:flex;flex-wrap:wrap;gap:12px}
.stats{display:flex;flex-wrap:wrap;gap:28px;margin-top:36px}
.stat b{display:block;font-family:var(--head);font-size:26px;font-weight:800}
.stat span{font-size:13px;color:var(--muted)}
.collage{position:relative;aspect-ratio:1/1;max-width:480px;justify-self:end;width:100%}
.collage .ph{position:absolute;border-radius:calc(var(--r) + 6px);overflow:hidden;background:var(--surface);box-shadow:0 30px 60px -25px rgba(0,0,0,.35);border:6px solid var(--card)}
.collage .ph img{width:100%;height:100%;object-fit:cover}
.collage .p0{inset:0 18% 18% 0}
.collage .p1{width:46%;aspect-ratio:1;right:0;bottom:0}
.collage .p2{width:34%;aspect-ratio:1;right:4%;top:2%}
.collage.one .p0{inset:0}
@media(max-width:860px){.hero{padding:40px 0}.hero .wrap{grid-template-columns:1fr;gap:36px}.collage{justify-self:center;max-width:420px}}
.strip{background:var(--accent);color:var(--on-accent);text-align:center;font-weight:700;font-size:14px;padding:10px 16px}
section{padding:72px 0}
.sec-head{display:flex;align-items:end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.sec-head h2{font-size:clamp(26px,3.4vw,36px);font-weight:800}
.sec-head p{color:var(--muted)}
.tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:18px}
.search{flex:1 1 260px;display:flex;align-items:center;gap:10px;background:var(--card);border:1.5px solid var(--border);border-radius:calc(var(--r) * .6 + 6px);padding:0 14px}
.search input{flex:1;border:0;background:none;padding:12px 0;font:inherit;color:inherit;outline:none;min-width:0}
select{font:inherit;color:inherit;background:var(--card);border:1.5px solid var(--border);border-radius:calc(var(--r) * .6 + 6px);padding:11px 12px;cursor:pointer}
.chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;margin-bottom:22px;scrollbar-width:none}
.chip{flex:none;border:1.5px solid var(--border);background:var(--card);padding:8px 16px;border-radius:99px;font-weight:600;font-size:14px;cursor:pointer}
.chip[aria-pressed=true]{background:var(--text);color:var(--bg);border-color:var(--text)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px}
@media(max-width:520px){.grid{grid-template-columns:1fr 1fr;gap:12px}}
.card{background:var(--card);border:1px solid var(--border);border-radius:var(--r);overflow:hidden;transition:transform .2s,box-shadow .2s}
.card:hover{transform:translateY(-3px);box-shadow:0 18px 40px -22px rgba(0,0,0,.35)}
.card-btn{all:unset;display:block;width:100%;cursor:pointer}
.thumb{position:relative;aspect-ratio:1;background:var(--surface);overflow:hidden}
.thumb img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.card:hover .thumb img{transform:scale(1.04)}
.noimg{display:grid;place-items:center;height:100%;font-size:48px}
.badge{position:absolute;top:10px;left:10px;background:#ef4444;color:#fff;font-weight:800;font-size:13px;padding:4px 9px;border-radius:8px}
.badge.alt{background:var(--accent);color:var(--on-accent)}
.info{padding:14px 16px 16px}
.info h3{font-family:var(--body);font-size:15px;font-weight:600;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.8em}
.price{margin-top:8px;font-weight:800;font-size:17px}
.price s{color:var(--muted);font-weight:500;font-size:13px;margin-left:4px}
.meta{margin-top:4px;font-size:13px;color:var(--muted);min-height:1.4em}
.empty{text-align:center;color:var(--muted);padding:40px 0;display:none}
.about{background:var(--surface)}
.about .wrap{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}
.about p.lead{font-size:18px;color:var(--muted);white-space:pre-line}
.feats{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.feat{background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:20px}
.feat i{font-style:normal;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);font-weight:800;margin-bottom:12px}
.feat b{display:block;margin-bottom:4px}
.feat span{font-size:14px;color:var(--muted)}
@media(max-width:860px){.about .wrap{grid-template-columns:1fr}.feats{grid-template-columns:1fr}}
.faq details{border-bottom:1px solid var(--border);padding:18px 0}
.faq summary{cursor:pointer;font-weight:700;font-size:17px;list-style:none;display:flex;justify-content:space-between;gap:16px}
.faq summary::after{content:'+';font-size:22px;line-height:1;color:var(--accent)}
.faq details[open] summary::after{content:'–'}
.faq details p{margin-top:10px;color:var(--muted)}
.faq .wrap{max-width:780px}
.final{text-align:center}
.final .box{background:var(--text);color:var(--bg);border-radius:calc(var(--r) + 8px);padding:56px 24px}
.final h2{font-size:clamp(26px,3.6vw,40px);margin-bottom:12px}
.final p{opacity:.75;margin-bottom:24px}
.final .cta-row{justify-content:center}
footer{padding:36px 0 90px;color:var(--muted);font-size:14px}
footer .wrap{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between}
footer a{text-decoration:none;font-weight:600}
.fab{position:fixed;right:18px;bottom:18px;z-index:30;width:58px;height:58px;border-radius:50%;background:#25d366;display:grid;place-items:center;box-shadow:0 12px 30px -8px rgba(0,0,0,.4);transition:transform .2s}
.fab:hover{transform:scale(1.06)}
dialog{border:0;padding:0;margin:auto;inset:0;border-radius:calc(var(--r) + 6px);width:min(960px,calc(100% - 24px));max-height:calc(100% - 24px);background:var(--card);color:var(--text);box-shadow:0 40px 100px -20px rgba(0,0,0,.5)}
dialog::backdrop{background:rgba(10,10,15,.6);backdrop-filter:blur(4px)}
.pd{display:grid;grid-template-columns:1fr 1fr}
.pd .gal{background:var(--surface)}
.pd .main{aspect-ratio:1;width:100%;object-fit:cover}
.thumbs{display:flex;gap:8px;padding:10px;overflow-x:auto}
.thumbs button{all:unset;cursor:pointer;width:58px;height:58px;border-radius:10px;overflow:hidden;flex:none;border:2px solid transparent}
.thumbs button[aria-current=true]{border-color:var(--accent)}
.thumbs img{width:100%;height:100%;object-fit:cover}
.pd .body{padding:28px;display:flex;flex-direction:column;gap:14px;overflow:auto;max-height:min(80vh,720px)}
.pd h2{font-size:24px}
.pd .price{font-size:26px;margin:0}
.pd ul{padding-left:0;list-style:none;display:grid;gap:6px}
.pd li::before{content:'✓';color:var(--accent);font-weight:800;margin-right:8px}
.pd .desc{color:var(--muted);font-size:14px;white-space:pre-line;max-height:180px;overflow:auto;border-top:1px solid var(--border);padding-top:12px}
.pd .acts{display:grid;gap:10px;margin-top:auto}
.close{position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:50%;border:0;background:var(--card);box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer;font-size:20px;z-index:2}
@media(max-width:760px){.pd{grid-template-columns:1fr}.pd .body{max-height:none;padding:20px}dialog{max-height:calc(100% - 16px)}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="brand" href="#"><div class="logo">${safeUrl(store.avatar) ? `<img src="${esc(siteImg(store.avatar, 96, optimize))}" alt="">` : initial}</div><span>${esc(store.name)}</span></a>
  <nav class="links"><a href="#produk">Produk</a><a href="#tentang">Tentang</a><a href="#faq">FAQ</a></nav>
  <a class="btn btn-primary" href="${esc(primaryCta.href)}" ${primaryCta.href.startsWith('#') ? '' : 'target="_blank" rel="noopener"'}>${esc(primaryCta.label)}</a>
</div></header>
${items.some((p) => p.disc) ? `<div class="strip">🔥 ${items.filter((p) => p.disc).length} produk sedang diskon hingga ${Math.max(...items.map((p) => p.disc))}% — cek sekarang!</div>` : ''}
<main>
<section class="hero"><div class="wrap">
  <div>
    <div class="eyebrow">${copy.category.emoji} ${esc(copy.category.label)}${store.location ? ` · ${esc(store.location.split(',')[0])}` : ''}</div>
    <h1>${esc(headline)}</h1>
    <p class="sub">${esc(copy.subheadline)}. ${esc(about.split(/(?<=[.!?])\s/)[0])}</p>
    <div class="cta-row">
      <a class="btn btn-primary" href="#produk">Belanja Sekarang</a>
      ${wa ? `<a class="btn btn-ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">💬 Tanya Admin</a>` : market && store.url ? `<a class="btn btn-ghost" href="${esc(safeUrl(store.url))}" target="_blank" rel="noopener">Toko ${market}</a>` : ''}
    </div>
    ${copy.stats.length ? `<div class="stats">${copy.stats.map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : ''}
  </div>
  ${heroImgs.length ? `<div class="collage${heroImgs.length < 3 ? ' one' : ''}">${(heroImgs.length < 3 ? heroImgs.slice(0, 1) : heroImgs).map((p, i) => `<div class="ph p${i}"><img src="${esc(i === 0 ? p.big[0] || p.img : p.img)}" alt="${esc(p.short)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}></div>`).join('')}</div>` : ''}
</div></section>

<section id="produk"><div class="wrap">
  <div class="sec-head"><div><h2>Produk Kami</h2><p>${items.length} produk pilihan dari ${esc(store.name)}</p></div></div>
  <div class="tools">
    <label class="search"><span aria-hidden="true">🔎</span><input id="q" type="search" placeholder="Cari produk…" aria-label="Cari produk"></label>
    <select id="sort" aria-label="Urutkan">
      <option value="pop">Terlaris</option><option value="low">Harga terendah</option><option value="high">Harga tertinggi</option>${items.some((p) => p.disc) ? '<option value="disc">Diskon terbesar</option>' : ''}
    </select>
  </div>
  ${cats.length > 1 ? `<div class="chips" role="group" aria-label="Kategori"><button class="chip" aria-pressed="true" data-cat="">Semua</button>${cats.map((c) => `<button class="chip" aria-pressed="false" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  <div class="grid" id="grid">${[...items].sort((a, b) => b.sold - a.sold || a.i - b.i).map(card).join('')}</div>
  <p class="empty" id="empty">Produk tidak ditemukan. Coba kata kunci lain.</p>
</div></section>

<section class="about" id="tentang"><div class="wrap">
  <div><h2 style="font-size:clamp(26px,3.4vw,36px);margin-bottom:16px">Tentang ${esc(store.name)}</h2><p class="lead">${esc(about)}</p></div>
  <div class="feats">${copy.features.map((f) => `<div class="feat"><i>${esc(f.icon)}</i><b>${esc(f.title)}</b><span>${esc(f.text)}</span></div>`).join('')}</div>
</div></section>

<section class="faq" id="faq"><div class="wrap">
  <div class="sec-head"><h2>Pertanyaan Umum</h2></div>
  ${copy.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
</div></section>

<section class="final"><div class="wrap"><div class="box">
  <h2>Siap belanja di ${esc(store.name)}?</h2>
  <p>${esc(copy.subheadline)}</p>
  <div class="cta-row"><a class="btn btn-primary" href="#produk">Lihat Semua Produk</a>${wa ? `<a class="btn btn-wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">Chat WhatsApp</a>` : ''}</div>
</div></div></section>
</main>

<footer><div class="wrap">
  <div>© ${year} ${esc(store.name)}${store.location ? ` · ${esc(store.location)}` : ''}</div>
  <div style="display:flex;gap:18px;flex-wrap:wrap">
    ${market && store.url ? `<a href="${esc(safeUrl(store.url))}" target="_blank" rel="noopener">${market}</a>` : ''}
    ${ig ? `<a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">Instagram</a>` : ''}
    ${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
  </div>
</div></footer>

${wa ? `<a class="fab" href="https://wa.me/${wa}?text=${encodeURIComponent(`Halo ${store.name}, saya mau tanya produk.`)}" target="_blank" rel="noopener" aria-label="Chat WhatsApp"><svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3M12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8m8.3-18.1C18.1 1.5 15.1.2 12 .2 5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.7c1.7.9 3.6 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.1-1.2-6.1-3.5-8.3"/></svg></a>` : ''}

<dialog id="dlg" aria-label="Detail produk"><button class="close" type="button" aria-label="Tutup">✕</button><div class="pd" id="pd"></div></dialog>

<script id="data" type="application/json">${json(data)}</script>
<script>
(function(){
var D=JSON.parse(document.getElementById('data').textContent),S=D.store,byId={};D.items.forEach(function(p){byId[p.id]=p});
var grid=document.getElementById('grid'),cards=[].slice.call(grid.children),q=document.getElementById('q'),sort=document.getElementById('sort'),empty=document.getElementById('empty'),cat='';
var rs=function(u){try{history.replaceState(null,'',u)}catch(x){}};
var rp=function(n){return 'Rp'+Math.round(n).toLocaleString('id-ID')};
var e=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function apply(){
  var term=q.value.trim().toLowerCase(),shown=0,mode=sort.value;
  cards.sort(function(a,b){var A=a.dataset,B=b.dataset;
    if(mode==='low')return A.price-B.price;if(mode==='high')return B.price-A.price;if(mode==='disc')return B.disc-A.disc;return B.sold-A.sold||A.i-B.i});
  cards.forEach(function(c){var ok=(!term||c.dataset.name.indexOf(term)>-1)&&(!cat||c.dataset.cat===cat);c.hidden=!ok;if(ok)shown++;grid.appendChild(c)});
  empty.style.display=shown?'none':'block';
}
q.addEventListener('input',apply);sort.addEventListener('change',apply);
[].forEach.call(document.querySelectorAll('.chip'),function(b){b.addEventListener('click',function(){cat=b.dataset.cat;[].forEach.call(document.querySelectorAll('.chip'),function(x){x.setAttribute('aria-pressed',x===b)});apply()})});
var dlg=document.getElementById('dlg'),pd=document.getElementById('pd');
function open(id,push){var p=byId[id];if(!p)return;
  var imgs=p.big.length?p.big:[p.img];
  var waMsg=encodeURIComponent('Halo '+S.name+', saya mau pesan:\\n\\n*'+p.name+'*\\nHarga: '+rp(p.price)+(p.url?'\\n'+p.url:'')+'\\n\\nApakah masih tersedia?');
  pd.innerHTML='<div class="gal">'+(imgs[0]?'<img class="main" src="'+e(imgs[0])+'" alt="'+e(p.short)+'">':'<div class="noimg" style="aspect-ratio:1">🛍️</div>')+(imgs.length>1?'<div class="thumbs">'+imgs.map(function(u,i){return '<button type="button" aria-current="'+(i===0)+'" data-src="'+e(u)+'"><img src="'+e(u)+'" alt="" loading="lazy"></button>'}).join('')+'</div>':'')+'</div>'+
  '<div class="body"><div style="font-size:13px;color:var(--muted);font-weight:600">'+e(p.cat)+'</div><h2>'+e(p.name)+'</h2>'+
  '<div class="price">'+rp(p.price)+(p.orig?' <s>'+rp(p.orig)+'</s> <span class="badge" style="position:static;margin-left:6px">-'+p.disc+'%</span>':'')+'</div>'+
  ((p.rating||p.sold)?'<div class="meta">'+[p.rating?'★ '+String(p.rating).replace('.',',')+(p.reviews?' ('+p.reviews+' ulasan)':''):'',p.sold?p.sold.toLocaleString('id-ID')+'+ terjual':'',p.stock!=null&&p.stock<=20&&p.stock>0?'Sisa '+p.stock:''].filter(Boolean).join(' · ')+'</div>':'')+
  (p.facts.length?'<ul>'+p.facts.map(function(f){return '<li>'+e(f)+'</li>'}).join('')+'</ul>':'')+
  (p.desc?'<div class="desc">'+e(p.desc)+'</div>':'')+
  '<div class="acts">'+(p.url&&S.market?'<a class="btn btn-primary" href="'+e(p.url)+'" target="_blank" rel="noopener">Beli di '+e(S.market)+'</a>':p.url?'<a class="btn btn-primary" href="'+e(p.url)+'" target="_blank" rel="noopener">Beli Sekarang</a>':'')+
  (S.wa?'<a class="btn btn-wa" href="https://wa.me/'+S.wa+'?text='+waMsg+'" target="_blank" rel="noopener">Pesan via WhatsApp</a>':'')+
  '<button class="btn btn-ghost" type="button" data-share>Bagikan produk</button></div></div>';
  [].forEach.call(pd.querySelectorAll('.thumbs button'),function(b){b.addEventListener('click',function(){pd.querySelector('.main').src=b.dataset.src;[].forEach.call(pd.querySelectorAll('.thumbs button'),function(x){x.setAttribute('aria-current',x===b)})})});
  pd.querySelector('[data-share]').addEventListener('click',function(){var url=location.href.split('#')[0]+'#produk-'+id;if(navigator.share)navigator.share({title:p.name,url:url}).catch(function(){});else navigator.clipboard.writeText(url).then(function(){this.textContent='Link disalin ✓'}.bind(this)).catch(function(){prompt('Salin link produk:',url)})});
  if(!dlg.open)dlg.showModal();if(push!==false)rs('#produk-'+id);
}
grid.addEventListener('click',function(ev){var c=ev.target.closest('.card');if(c)open(c.dataset.id)});
dlg.querySelector('.close').addEventListener('click',function(){dlg.close()});
dlg.addEventListener('click',function(ev){if(ev.target===dlg)dlg.close()});
dlg.addEventListener('close',function(){if(/^#produk-/.test(location.hash))rs(location.pathname+location.search)});
var m=location.hash.match(/^#produk-(.+)$/);if(m)open(decodeURIComponent(m[1]),false);
})();
</script>
</body>
</html>`;
}
