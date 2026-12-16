<p align="center"><img src="public/logo.svg" alt="Etalase" height="64"></p>

# Etalase

**Live:** https://muhammad-zaidan.github.io/etalase/

**Link toko Tokopedia / Shopee → post Instagram, caption + hashtag, dan website toko online.**
Gratis, tanpa daftar, tanpa AI berbayar.

Tempel link toko (atau produk), lalu Etalase membuat:

| | |
|---|---|
| 📸 **Post Instagram** | 5 template produk (Sorot, Promo, Detail, Bukti Sosial, Minimal) + template Katalog 4 produk. Ukuran Feed 4:5, Feed 1:1, dan Story 9:16. Warna otomatis diambil dari foto produk, atau pilih sendiri. Unduh PNG per post atau semuanya sekaligus (ZIP + `caption.txt`). |
| ✍️ **Caption + hashtag** | Disusun dari **data asli** produk: bahan, ukuran, isi/kapasitas, warna, BPOM/halal/garansi (diambil dari judul), harga, diskon, jumlah terjual, rating, dan sisa stok. Ada 4 gaya bahasa (Santai, Hard-sell, Profesional, Gen Z) dengan tombol "Variasi lain". Maksimal 15 hashtag: produk, kategori, kota, dan marketplace. Bisa diedit langsung. |
| 🌐 **Website toko** | Satu file `index.html` (±100 KB) dengan pencarian, filter kategori, urutkan, detail produk, tombol **Beli di Tokopedia/Shopee** dan **Pesan via WhatsApp**, FAQ, JSON-LD (SEO Google), dan OpenGraph. Tersedia 5 tema. Unduh ZIP + panduan online gratis lewat Netlify Drop / GitHub Pages / Vercel. |

## Cara ambil data toko

1. **Tempel link** → otomatis lewat server (`/api/scrape`). Hanya aktif kalau di-deploy ke **Vercel** atau dijalankan dengan `npm run dev`.
   Tokopedia memakai gateway GraphQL publiknya. Shopee memakai API v4, tapi Shopee sering memblokir IP server (anti-bot).
2. **Bookmarklet** (paling andal): seret tombol *Kirim ke Etalase* ke bookmark bar, buka halaman toko/produk di Tokopedia/Shopee, lalu klik bookmark-nya. Bookmarklet berjalan di browser pengguna sendiri: mencoba API marketplace (same-origin), kalau gagal membaca kartu produk di layar. Data dikirim ke Etalase lewat URL hash, tanpa server.
3. **Tempel data**: JSON dari bookmarklet, tabel CSV/TSV dari Excel/Google Sheets (kolom `nama`, `harga`, opsional `harga coret`, `gambar`, `link`, `terjual`, `rating`, `stok`, `deskripsi`), atau satu produk per baris (`Kaos Polos - Rp45.000 - https://foto.jpg`).
4. **Toko contoh**: untuk mencoba semua fitur.

Produk bisa diedit, ditambah, atau dihapus. Info toko (WhatsApp, Instagram, kota, tagline) dipakai di caption, desain post, dan website. Semua tersimpan di browser (localStorage).

## Deploy

**Vercel (fitur lengkap, termasuk ambil data otomatis dari link)**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Muhammad-Zaidan/etalase)

Tidak perlu konfigurasi. `vercel.json` sudah mengatur build dan fungsi `api/scrape.js` serta `api/img.js` (proxy gambar supaya PNG bisa diekspor).

**GitHub Pages (statis: bookmarklet, tempel data, contoh)**

Setiap push ke `main` di-deploy oleh `.github/workflows/deploy.yml` ke branch `gh-pages`.
Setup sekali: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `gh-pages` / root**.

## Develop

```bash
npm install
npm run dev     # http://localhost:5173 — frontend + /api dalam satu server
npm test        # unit test: parser harga, deteksi link, caption, importer, scraper (fetch di-mock), keamanan website
npm run build   # hasil di dist/
```

Logo: `public/logo.svg` (logo + nama), `public/favicon.svg` (ikon etalase toko dengan kanopi), `public/og.png` (gambar preview saat link dibagikan, 1200×630).

Stack: React 18 + Vite, `html-to-image` (ekspor PNG), `jszip`, font Plus Jakarta Sans (self-hosted). Gambar diproksikan lewat [wsrv.nl](https://wsrv.nl) (CDN gambar open-source gratis) agar cepat, berformat WebP, dan aman untuk canvas.

```
api/            fungsi serverless Vercel (scrape, proxy gambar)
server/scraper/ Tokopedia GraphQL, Shopee v4, ekstraktor JSON-LD/OpenGraph generik
src/lib/        normalisasi data, mesin caption (categories, attributes, captions), bookmarklet, importer, generator website
src/components/ UI: layar impor, studio post, studio website
test/           node:test
```

### Mesin caption (tanpa AI)

- `categories.js`: 17 kategori (fashion, fashion muslim, sepatu, tas, aksesoris HP, elektronik, kecantikan, makanan, ibu & bayi, rumah & dapur, kesehatan, olahraga, otomotif, perhiasan, hobi, ATK, hewan). Masing-masing punya kosakata hook, manfaat, hashtag, dan copy website.
- `attributes.js`: mengekstrak fakta dari judul marketplace yang penuh keyword, misalnya *"Kaos Polos Cotton Combed 30s Pria Wanita S M L XL Hitam Putih Murah COD"* → `Cotton combed 30s`, `Ukuran S, M, L, XL`, `Pilihan warna hitam, putih`. Juga membersihkan nama tampilan menjadi *"Kaos Polos Cotton Combed 30s Pria Wanita"*.
- `captions.js`: hook berbasis data (diskon besar → hook promo, terjual banyak → best seller), poin fakta + manfaat, harga coret (Unicode strikethrough supaya tetap tercoret di Instagram), bukti sosial, urgensi stok, CTA (WhatsApp / marketplace), lokasi, dan hashtag. RNG ber-seed membuat hasil konsisten; "Variasi lain" mengganti seed. Diskon, jumlah terjual, dan stok hanya disebut kalau datanya ada.
