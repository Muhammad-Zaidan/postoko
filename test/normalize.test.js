import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePrice, parseCount, detectSource, normalizeStore, formatRupiah, formatCount } from '../src/lib/normalize.js';

test('parsePrice handles Indonesian formats', () => {
  assert.equal(parsePrice('Rp1.250.000'), 1250000);
  assert.equal(parsePrice('Rp 45.000'), 45000);
  assert.equal(parsePrice('15,5rb'), 15500);
  assert.equal(parsePrice('2jt'), 2000000);
  assert.equal(parsePrice(99000), 99000);
  assert.equal(parsePrice('99000.00'), 99000);
  assert.equal(parsePrice(''), 0);
});

test('parseCount handles sold labels', () => {
  assert.equal(parseCount('1,2rb terjual'), 1200);
  assert.equal(parseCount('10RB+'), 10000);
  assert.equal(parseCount('250+ terjual'), 250);
  assert.equal(parseCount('1.234'), 1234);
});

test('detectSource recognises shops, products and short links', () => {
  assert.deepEqual(detectSource('https://www.tokopedia.com/kopiku'), { source: 'tokopedia', kind: 'shop', shop: 'kopiku', slug: null, url: 'https://www.tokopedia.com/kopiku' });
  assert.equal(detectSource('tokopedia.com/kopiku/kopi-susu-1l?extParam=1').kind, 'product');
  assert.equal(detectSource('https://www.tokopedia.com/kopiku/etalase/kopi').kind, 'shop');
  assert.equal(detectSource('https://tokopedia.link/abc').kind, 'short');
  const sp = detectSource('https://shopee.co.id/Kaos-Polos-i.123.456');
  assert.equal(sp.kind, 'product');
  assert.equal(sp.itemId, '456');
  assert.equal(detectSource('https://shopee.co.id/hijabcantik').username, 'hijabcantik');
  assert.equal(detectSource('https://shopee.co.id/shop/777').shopId, '777');
  assert.equal(detectSource('https://www.tokopedia.com/search?q=x'), null);
  assert.equal(detectSource('bukan link'), null);
});

test('normalizeStore computes discounts and dedupes', () => {
  const s = normalizeStore({ products: [
    { name: 'A', price: 'Rp80.000', originalPrice: 'Rp100.000', url: 'https://x/a?y=1' },
    { name: 'A dup', price: 1, url: 'https://x/a?y=2' },
    { name: 'B', price: 50, originalPrice: 40 },
  ] });
  assert.equal(s.products.length, 2);
  assert.equal(s.products[0].discount, 20);
  assert.equal(s.products[1].originalPrice, 0, 'original below price is dropped');
  assert.equal(s.products[1].discount, 0);
});

test('formatters', () => {
  assert.equal(formatRupiah(1250000), 'Rp1.250.000');
  assert.equal(formatCount(1250), '1,2rb');
  assert.equal(formatCount(999), '999');
});
