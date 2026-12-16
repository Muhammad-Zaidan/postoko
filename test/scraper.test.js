import test from 'node:test';
import assert from 'node:assert/strict';
import { scrape } from '../server/scraper/index.js';
import { extractGeneric } from '../server/scraper/html.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function mockFetch(handler) {
  const orig = globalThis.fetch;
  globalThis.fetch = async (url, opts) => handler(String(url), opts);
  return () => (globalThis.fetch = orig);
}

test('Tokopedia shop via GraphQL', async () => {
  const restore = mockFetch((url, opts) => {
    const op = url.split('/').pop();
    const vars = JSON.parse(opts.body)[0].variables;
    if (op === 'ShopInfoCore') {
      assert.equal(vars.domain, 'kopiku');
      return json([{ data: { shopInfoByID: { result: [{ shopCore: { name: 'Kopiku', domain: 'kopiku', shopID: '42', description: 'Kopi', tagLine: '' }, shopAssets: { avatar: 'https://images.tokopedia.net/a.jpg' }, location: 'Jakarta', favoriteData: { totalFavorite: 1500 }, shopStats: { productSold: 10000 } }] } } }]);
    }
    if (op === 'ShopRating') return json([{ data: { productrevGetShopRating: { ratingScore: 4.8 } } }]);
    return json([{ data: { GetShopProduct: { links: { next: '' }, data: [
      { product_id: '1', name: 'Kopi Susu 1 Liter', product_url: 'https://www.tokopedia.com/kopiku/kopi-susu', stock: 5, price: { text_idr: 'Rp85.000' }, primary_image: { original: 'https://images.tokopedia.net/p.jpg' }, stats: { reviewCount: 120, averageRating: '4.9' }, label_groups: [{ position: 'integrity', title: '500+ terjual' }], campaign: { original_price_fmt: 'Rp100.000', discounted_price_fmt: 'Rp85.000', discounted_percentage: 15 } },
    ] } } }]);
  });
  try {
    const s = await scrape('https://www.tokopedia.com/kopiku');
    assert.equal(s.name, 'Kopiku');
    assert.equal(s.rating, 4.8);
    assert.equal(s.followers, 1500);
    assert.deepEqual([s.products[0].price, s.products[0].originalPrice, s.products[0].discount, s.products[0].sold, s.products[0].stock], [85000, 100000, 15, 500, 5]);
  } finally {
    restore();
  }
});

test('Shopee anti-bot response becomes a bookmarklet hint', async () => {
  const restore = mockFetch(() => json({ error: 90309999, is_customized: true }, 403));
  try {
    await assert.rejects(scrape('https://shopee.co.id/hijabcantik'), (e) => e.hint === 'bookmarklet' && e.status === 503);
  } finally {
    restore();
  }
});

test('Shopee shop API mapping (prices are x100000)', async () => {
  const restore = mockFetch((url) => {
    if (url.includes('get_shop_base')) return json({ error: 0, data: { shopid: 7, name: 'Hijab Cantik', account: { username: 'hijabcantik', portrait: 'abc' }, follower_count: 900, rating_star: 4.91, shop_location: 'KOTA BANDUNG' } });
    return json({ error: 0, data: { items: [{ item_basic: { itemid: 5, shopid: 7, name: 'Pashmina Ceruty', price: 3500000000, price_before_discount: 4900000000, raw_discount: 29, image: 'img1', historical_sold: 1234, item_rating: { rating_star: 4.95, rating_count: [88] }, stock: 3 } }] } });
  });
  try {
    const s = await scrape('https://shopee.co.id/hijabcantik');
    const p = s.products[0];
    assert.equal(s.avatar, 'https://down-id.img.susercontent.com/file/abc');
    assert.deepEqual([p.price, p.originalPrice, p.discount, p.sold, p.rating, p.reviews], [35000, 49000, 29, 1234, 5, 88]);
    assert.match(p.url, /-i\.7\.5$/);
  } finally {
    restore();
  }
});

test('generic JSON-LD product page', () => {
  const html = `<html><head><meta property="og:site_name" content="Toko Web"><script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"Tas Kanvas","image":["https://x/t.jpg"],"offers":{"@type":"Offer","price":"125000","priceCurrency":"IDR"},"aggregateRating":{"ratingValue":"4.7","reviewCount":"30"}}</script></head></html>`;
  const g = extractGeneric(html, 'https://x/tas');
  assert.equal(g.name, 'Toko Web');
  assert.equal(g.products[0].name, 'Tas Kanvas');
  assert.equal(g.products[0].price, '125000');
});

test('unknown link is a 400', async () => {
  await assert.rejects(scrape('halo'), (e) => e.status === 400);
});
