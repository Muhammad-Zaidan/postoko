import test from 'node:test';
import assert from 'node:assert/strict';
import { importText, parseTable, parseLines } from '../src/lib/importers.js';

test('CSV with Indonesian headers and quoted commas', () => {
  const rows = parseTable('nama,harga,harga coret,gambar\n"Kaos, Polos",45000,79000,https://x/a.jpg\nHoodie,149000,,');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, 'Kaos, Polos');
  assert.equal(rows[0].originalPrice, '79000');
});

test('TSV pasted from a spreadsheet', () => {
  const s = importText('Nama Produk\tHarga\tTerjual\nSepatu\tRp250.000\t1rb');
  assert.equal(s.products[0].price, 250000);
  assert.equal(s.products[0].sold, 1000);
});

test('one product per line', () => {
  const p = parseLines('Kaos Polos Hitam - Rp45.000 - https://cdn.x/kaos.jpg\nHoodie Rp150.000 Rp120.000');
  assert.equal(p[0].name, 'Kaos Polos Hitam');
  assert.equal(p[0].image, 'https://cdn.x/kaos.jpg');
  assert.equal(p[1].price, 120000);
  assert.equal(p[1].originalPrice, 150000);
});

test('bookmarklet JSON', () => {
  const s = importText(JSON.stringify({ name: 'Toko A', source: 'shopee', products: [{ name: 'X', price: 'Rp10.000' }] }));
  assert.equal(s.name, 'Toko A');
  assert.equal(s.products[0].price, 10000);
});

test('helpful error on garbage', () => {
  assert.throws(() => importText('halo apa kabar'), /Tidak ada produk/);
  assert.throws(() => importText('{oops'), /JSON/);
});
