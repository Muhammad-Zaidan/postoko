import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSite } from '../src/lib/site/buildSite.js';
import { SITE_THEMES } from '../src/lib/site/themes.js';
import { normalizeStore } from '../src/lib/normalize.js';

const store = normalizeStore({ source: 'tokopedia', url: 'https://www.tokopedia.com/x', name: 'Toko <b>"X"</b>', whatsapp: '0812', products: [
  { id: 'p1', name: 'Kaos </script><script>alert(1)</script>', price: 45000, image: 'javascript:alert(1)', url: 'javascript:alert(2)' },
  { id: 'p2', name: 'Kemeja Linen', price: 120000, originalPrice: 150000, image: 'https://images.tokopedia.net/k.jpg', url: 'https://www.tokopedia.com/x/kemeja' },
] });

test('site escapes user content and drops unsafe URLs', () => {
  const html = buildSite(store, store.products, {});
  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /javascript:alert/);
  assert.match(html, /<title>Toko &quot;X&quot;/);
  assert.doesNotMatch(html, /<b>"X"/);
  assert.equal((html.match(/<\/script>/g) || []).length, 3, 'only our own three script tags close');
});

test('every theme builds, with SEO + WhatsApp + marketplace link', () => {
  for (const t of SITE_THEMES) {
    const html = buildSite(store, store.products, { theme: t.id });
    assert.match(html, /application\/ld\+json/);
    assert.match(html, /og:title/);
    assert.match(html, /wa\.me\/62812/);
    assert.match(html, /Beli di /);
    assert.match(html, /-20%/);
  }
});

test('image optimisation can be turned off', () => {
  assert.match(buildSite(store, store.products, {}), /wsrv\.nl\/\?url=https%3A%2F%2Fimages\.tokopedia\.net/);
  assert.doesNotMatch(buildSite(store, store.products, { optimizeImages: false }), /wsrv\.nl\/\?url/);
});
