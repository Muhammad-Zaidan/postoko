import test from 'node:test';
import assert from 'node:assert/strict';
import { shortName, extractAttributes } from '../src/lib/copy/attributes.js';
import { detectCategory } from '../src/lib/copy/categories.js';
import { productCaption, catalogCaption, siteCopy, toWaNumber, TONES } from '../src/lib/copy/captions.js';
import { normalizeStore } from '../src/lib/normalize.js';

const store = normalizeStore({ source: 'shopee', name: 'Kaosku', location: 'Kota Bandung, Jawa Barat', whatsapp: '0812-3456-7890', products: [
  { id: 'a', name: '[PROMO] Kaos Polos Cotton Combed 30s Pria Wanita S M L XL Hitam Putih Murah COD', price: 45000, originalPrice: 79000, sold: '1,2rb', rating: 4.9, reviews: 320, stock: 12 },
  { id: 'b', name: 'Serum Niacinamide 10% BPOM 30ml', price: 89000 },
] });

test('shortName strips marketplace noise', () => {
  assert.equal(shortName(store.products[0].name), 'Kaos Polos Cotton Combed 30s Pria Wanita');
  assert.equal(shortName('HIJAB PASHMINA CERUTY BABYDOLL PREMIUM 180x75'), 'Hijab Pashmina Ceruty Babydoll Premium');
});

test('attributes are facts from the title', () => {
  const { facts } = extractAttributes(store.products[0]);
  assert.ok(facts.includes('Cotton combed 30s'));
  assert.ok(facts.includes('Ukuran S, M, L, XL'));
  assert.ok(facts.some((f) => f.startsWith('Pilihan warna hitam, putih')));
  const serum = extractAttributes(store.products[1]).facts;
  assert.ok(serum.includes('Isi 30 ml'));
  assert.ok(serum.includes('Sudah terdaftar BPOM'));
});

test('category detection', () => {
  assert.equal(detectCategory(store.products[0]).id, 'fashion');
  assert.equal(detectCategory(store.products[1]).id, 'beauty');
  assert.equal(detectCategory({ name: 'Pashmina Ceruty' }).id, 'muslim');
  assert.equal(detectCategory({ name: 'Sneakers Pria Casual' }).id, 'sepatu');
  assert.equal(detectCategory({ name: 'Barang Unik' }).id, 'umum');
});

test('captions quote real data in every tone and are deterministic', () => {
  for (const { id } of TONES) {
    const c = productCaption(store.products[0], store, { tone: id });
    assert.match(c.full, /Rp45\.000/);
    assert.match(c.full, /43%|Rp34\.000/);
    assert.match(c.full, /1,2rb/);
    assert.match(c.full, /wa\.me\/6281234567890/);
    assert.ok(c.hashtags.length <= 15 && c.hashtags.length >= 8);
    assert.equal(new Set(c.hashtags).size, c.hashtags.length, 'no duplicate hashtags');
    assert.ok(c.full.length < 2200, 'fits Instagram limit');
    assert.equal(productCaption(store.products[0], store, { tone: id }).full, c.full);
  }
  assert.notEqual(productCaption(store.products[0], store, { variant: 1 }).full, productCaption(store.products[0], store, { variant: 2 }).full);
});

test('captions never invent a discount, sold count or stock', () => {
  const c = productCaption(store.products[1], store, { tone: 'promo' }).full;
  assert.doesNotMatch(c, /diskon|terjual|stok/i);
});

test('catalog caption and site copy', () => {
  const c = catalogCaption(store, store.products, { tone: 'santai' });
  assert.match(c.full, /1\. Kaos Polos/);
  const s = siteCopy(store, store.products);
  assert.match(s.subheadline, /mulai Rp45\.000/);
  assert.ok(s.faq.length >= 3);
});

test('toWaNumber', () => {
  assert.equal(toWaNumber('0812-3456-7890'), '6281234567890');
  assert.equal(toWaNumber('+62 812 345'), '62812345');
  assert.equal(toWaNumber('812345'), '62812345');
});
