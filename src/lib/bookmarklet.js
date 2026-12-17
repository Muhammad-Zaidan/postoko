// The bookmarklet runs *inside the user's own browser tab* on Tokopedia or
// Shopee. Because it is a normal visitor session, anti-bot walls do not apply:
// it first asks the marketplace's own API (same origin, same cookies), and
// falls back to reading the product cards on screen. The result is sent to
// the app through the URL hash — no server involved.

/* eslint-disable no-var */
function collector(APP) {
  if (window.__postoko) return window.__postoko.focus();
  var host = location.hostname;
  var isTokped = /(^|\.)tokopedia\.com$/.test(host);
  var isShopee = /(^|\.)shopee\.co\.id$/.test(host);

  var box = document.createElement('div');
  box.setAttribute('style', 'position:fixed;z-index:2147483647;top:16px;right:16px;width:300px;background:#0f172a;color:#fff;font:500 14px/1.45 system-ui,-apple-system,sans-serif;padding:16px 18px;border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.35)');
  box.innerHTML = '<div style="font-weight:800;font-size:15px;margin-bottom:6px">🛍️ Postoko</div><div data-msg>Membaca produk…</div><div data-act style="margin-top:12px;display:flex;gap:8px"></div>';
  document.body.appendChild(box);
  window.__postoko = { focus: function () { box.scrollIntoView(); } };
  var msg = function (t) { box.querySelector('[data-msg]').textContent = t; };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var txt = function (el) { return ((el && (el.innerText || el.textContent)) || '').trim(); };
  var num = function (s) { return parseInt(String(s || '').replace(/\D/g, ''), 10) || 0; };
  var metaC = function (k) { var m = document.querySelector('meta[property="' + k + '"],meta[name="' + k + '"]'); return m ? m.content : ''; };
  var withTimeout = function (p, ms) { return Promise.race([p, sleep(ms).then(function () { throw new Error('timeout'); })]); };

  function bigImage(src) {
    if (!src) return '';
    return src
      .replace(/\/cache\/\d+-square\//, '/cache/500-square/')
      .replace(/(susercontent\.com\/file\/[\w-]+)_tn(\.\w+)?$/, '$1')
      .replace(/@resize_w\d+_nl/, '');
  }

  function isProductLink(a) {
    var u;
    try { u = new URL(a.href); } catch (e) { return false; }
    if (isShopee) return /-i\.\d+\.\d+/.test(u.pathname) || /^\/product\/\d+\/\d+/.test(u.pathname);
    if (isTokped) {
      if (!/tokopedia\.com$/.test(u.hostname)) return false;
      var p = u.pathname.split('/').filter(Boolean);
      return p.length === 2 && !/^(etalase|product|review|info|feed|campaign|note)$/.test(p[1]) && !/^(search|discovery|promo|p|help|cart|find)$/.test(p[0]);
    }
    return /\/(p|product|products|item)\//.test(u.pathname);
  }

  function bestImg(root) {
    var imgs = root.querySelectorAll('img'), best = '', area = 0;
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      var src = im.currentSrc || im.src || im.getAttribute('data-src') || '';
      if (!src || src.indexOf('data:') === 0 || /icon|badge|logo|\.svg/i.test(src)) continue;
      var r = im.getBoundingClientRect();
      var a = r.width * r.height || im.naturalWidth * im.naturalHeight;
      if (a > area) { area = a; best = src; }
    }
    return bigImage(best);
  }

  function parseCard(a) {
    var el = a, card = a;
    for (var i = 0; i < 7 && el; i++) {
      if (/Rp\s?\d/.test(txt(el))) { card = el; break; }
      el = el.parentElement;
    }
    var t = txt(card);
    var lines = t.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    var name = '';
    lines.forEach(function (l) {
      if (/Rp\s?\d|%|terjual|^\d|^[0-5][.,]\d$|^(ad|iklan|cod|star\+?|mall|diskon|preferred|official store|pro|termurah)$/i.test(l)) return;
      if (l.length > name.length) name = l;
    });
    name = name || a.getAttribute('title') || a.getAttribute('aria-label') || (a.querySelector('img') || {}).alt || '';
    var prices = t.match(/Rp\s?[\d.]+/g) || [];
    var price = prices[0] || '', orig = '';
    var isRange = /Rp\s?[\d.]+\s?[-–]\s?Rp/.test(t);
    if (!isRange && prices[1] && num(prices[1]) !== num(prices[0])) {
      price = num(prices[0]) < num(prices[1]) ? prices[0] : prices[1];
      orig = num(prices[0]) < num(prices[1]) ? prices[1] : prices[0];
    }
    var sold = t.match(/([\d.,]+\s?(?:rb|jt|RB|JT)?\+?)\s*terjual/i);
    var rating = t.match(/(?:^|\n|\s)([0-5][.,]\d)(?:\s|\n|$)/);
    var u = new URL(a.href);
    return {
      name: name,
      url: u.origin + u.pathname,
      image: bestImg(card),
      price: price,
      originalPrice: orig,
      sold: sold ? sold[1] : '',
      rating: rating ? rating[1] : '',
    };
  }

  function fromDom() {
    var seen = {}, out = [];
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (!isProductLink(a)) continue;
      var key = a.href.split('?')[0];
      if (seen[key]) continue;
      var p = parseCard(a);
      if (!p.name || !p.price) continue;
      seen[key] = 1;
      out.push(p);
    }
    return out;
  }

  function fromJsonLd() {
    var out = [];
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try {
        [].concat(JSON.parse(s.textContent)).forEach(function (d) {
          if (String(d['@type']).toLowerCase() !== 'product') return;
          var o = [].concat(d.offers || [])[0] || {};
          out.push({ name: d.name, description: d.description, image: [].concat(d.image || [])[0], images: [].concat(d.image || []), price: o.price || o.lowPrice, url: location.origin + location.pathname, rating: d.aggregateRating && d.aggregateRating.ratingValue, reviews: d.aggregateRating && d.aggregateRating.reviewCount });
        });
      } catch (e) { /* ignore */ }
    });
    return out;
  }

  async function shopeeApi() {
    var parts = location.pathname.split('/').filter(Boolean);
    var item = location.pathname.match(/-i\.(\d+)\.(\d+)/);
    var q = item ? 'shopid=' + item[1] : /^shop$/.test(parts[0]) ? 'shopid=' + parts[1] : 'username=' + encodeURIComponent(parts[0]);
    var h = { headers: { 'x-api-source': 'pc', 'x-shopee-language': 'id', 'x-requested-with': 'XMLHttpRequest' }, credentials: 'include' };
    var base = await (await fetch('/api/v4/shop/get_shop_base?entry_point=ShopByPDP&version=2&' + q, h)).json();
    var b = base && base.data;
    if (!b || !b.shopid) throw new Error('no shop');
    var items = [];
    for (var off = 0; off < 90; off += 30) {
      var r = await (await fetch('/api/v4/shop/rcmd_items?bundle=shop_page_category_tab_main&limit=30&offset=' + off + '&shop_id=' + b.shopid + '&sort_type=2&upstream=', h)).json();
      var list = (r && r.data && r.data.items) || [];
      items = items.concat(list);
      if (list.length < 30) break;
    }
    if (!items.length) throw new Error('no items');
    var img = function (id) { return id ? 'https://down-id.img.susercontent.com/file/' + id : ''; };
    return {
      name: b.name, username: b.account && b.account.username, description: b.description,
      avatar: img(b.account && b.account.portrait), location: b.shop_location, rating: b.rating_star, followers: b.follower_count,
      products: items.map(function (it) {
        it = it.item_basic || it;
        var slug = String(it.name || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
        return { id: it.itemid, name: it.name, url: 'https://shopee.co.id/' + slug + '-i.' + it.shopid + '.' + it.itemid, price: Math.round((it.price || it.price_min) / 1e5), originalPrice: Math.round((it.price_before_discount || 0) / 1e5), image: img(it.image), images: (it.images || []).map(img), rating: it.item_rating && it.item_rating.rating_star, reviews: it.item_rating && it.item_rating.rating_count && it.item_rating.rating_count[0], sold: it.historical_sold || it.sold, stock: it.stock };
      }),
    };
  }

  async function tokpedApi() {
    var domain = location.pathname.split('/').filter(Boolean)[0];
    var gql = async function (op, query, variables) {
      var r = await fetch('https://gql.tokopedia.com/graphql/' + op, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json', 'x-source': 'tokopedia-lite', 'x-tkpd-lite-service': 'zeus' }, body: JSON.stringify([{ operationName: op, variables: variables, query: query }]) });
      var j = await r.json();
      return (j[0] || j).data;
    };
    var info = await gql('ShopInfoCore', 'query ShopInfoCore($id: Int!, $domain: String) { shopInfoByID(input: {shopIDs: [$id], fields: ["assets", "core", "location", "favorite", "shopstats"], domain: $domain, source: "shoppage"}) { result { shopCore { name domain shopID description tagLine } shopAssets { avatar cover } location favoriteData { totalFavorite } shopStats { productSold } } } }', { id: 0, domain: domain });
    var s = info.shopInfoByID.result[0];
    var sid = String(s.shopCore.shopID);
    var products = [];
    for (var page = 1; page <= 3; page++) {
      var d = await gql('ShopProducts', 'query ShopProducts($sid: String!, $page: Int, $perPage: Int, $sort: Int) { GetShopProduct(shopID: $sid, filter: {page: $page, perPage: $perPage, sort: $sort}) { links { next } data { product_id name product_url stock price { text_idr } primary_image { original } stats { reviewCount averageRating } label_groups { position title } campaign { original_price_fmt discounted_price_fmt discounted_percentage } } } }', { sid: sid, page: page, perPage: 30, sort: 8 });
      var rows = d.GetShopProduct.data || [];
      rows.forEach(function (p) {
        var c = p.campaign || {}, disc = Number(c.discounted_percentage) > 0;
        var sold = (p.label_groups || []).filter(function (l) { return l.position === 'integrity'; })[0];
        products.push({ id: p.product_id, name: p.name, url: p.product_url, price: disc ? c.discounted_price_fmt : p.price.text_idr, originalPrice: disc ? c.original_price_fmt : '', image: p.primary_image && p.primary_image.original, rating: p.stats && p.stats.averageRating, reviews: p.stats && p.stats.reviewCount, sold: sold ? sold.title : '', stock: p.stock });
      });
      if (!d.GetShopProduct.links.next || rows.length < 30) break;
    }
    if (!products.length) throw new Error('no products');
    // The shop API only gives 200px photos; the product page has a 700px one. 12 = what the app selects by default.
    msg('Mengambil foto ukuran besar…');
    await Promise.all(products.slice(0, 12).map(function (p) {
      var load = async function () {
        var html = await (await fetch(location.origin + new URL(p.url).pathname)).text();
        var m = new DOMParser().parseFromString(html, 'text/html').querySelector('meta[property="og:image"]');
        return m && m.content;
      };
      return withTimeout(load(), 6000).then(function (big) { if (big) p.image = big; }, function () { /* keep the small photo */ });
    }));
    return { name: s.shopCore.name, username: s.shopCore.domain, tagline: s.shopCore.tagLine, description: s.shopCore.description, avatar: s.shopAssets.avatar, cover: s.shopAssets.cover, location: s.location, followers: s.favoriteData.totalFavorite, sold: s.shopStats.productSold, products: products };
  }

  function shopMeta() {
    var title = metaC('og:title') || document.title;
    var h1 = txt(document.querySelector('h1'));
    var name = (h1 && h1.length < 60 ? h1 : title.split(/\s[|\-–]\s/)[0]).replace(/^jual produk\s+/i, '').replace(/\s*\|.*$/, '');
    return { name: name, description: metaC('og:description') || metaC('description'), avatar: metaC('og:image') };
  }

  async function autoScroll() {
    var last = 0;
    for (var i = 0; i < 12; i++) {
      window.scrollBy(0, window.innerHeight * 1.5);
      await sleep(550);
      var n = fromDom().length;
      msg('Membaca produk… (' + n + ' ditemukan)');
      if (n >= 80 || (n === last && i > 3)) break;
      last = n;
    }
    window.scrollTo(0, 0);
  }

  function encode(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function finish(store) {
    store.source = isTokped ? 'tokopedia' : isShopee ? 'shopee' : 'web';
    store.url = location.origin + '/' + (store.username || location.pathname.split('/').filter(Boolean)[0] || '');
    var n = store.products.length;
    if (!n) {
      msg('Tidak ada produk terbaca. Buka halaman toko (tab Produk) atau halaman produk, lalu coba lagi.');
      return;
    }
    msg('✅ ' + n + ' produk dari "' + store.name + '" siap dikirim.');
    var act = box.querySelector('[data-act]');
    var btn = function (label, primary, fn) {
      var b = document.createElement('button');
      b.textContent = label;
      b.setAttribute('style', 'flex:1;border:0;border-radius:10px;padding:10px;font:700 13px system-ui;cursor:pointer;' + (primary ? 'background:#f97316;color:#fff' : 'background:#334155;color:#fff'));
      b.onclick = fn;
      act.appendChild(b);
    };
    var payload = encode(store);
    btn('Buka di Postoko', true, function () { window.open(APP + '#import=' + payload, '_blank'); });
    btn('Salin data', false, function () {
      navigator.clipboard.writeText(JSON.stringify(store)).then(function () { msg('Data disalin. Tempel di tab "Tempel data" pada Postoko.'); });
    });
    btn('✕', false, function () { box.remove(); delete window.__postoko; });
  }

  (async function () {
    var store = null;
    try {
      if (isShopee) store = await withTimeout(shopeeApi(), 15000);
      else if (isTokped) store = await withTimeout(tokpedApi(), 15000);
    } catch (e) { store = null; }
    if (!store || !store.products || !store.products.length) {
      var ld = fromJsonLd();
      await autoScroll();
      var dom = fromDom();
      store = shopMeta();
      store.products = ld.concat(dom);
    }
    finish(store);
  })();
}

export function bookmarkletHref(appUrl) {
  const code = `(${collector.toString()})(${JSON.stringify(appUrl)})`;
  return `javascript:${encodeURIComponent(code)}`;
}

/** Reads `#import=<base64url json>` written by the bookmarklet. */
export function readImportHash(hash = location.hash) {
  const m = hash.match(/#import=([\w-]+)/);
  if (!m) return null;
  try {
    const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}
