import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchStore, hasBackend } from '../lib/api.js';
import { detectSource } from '../lib/normalize.js';
import { bookmarkletHref } from '../lib/bookmarklet.js';
import { importText } from '../lib/importers.js';
import { demoStore } from '../lib/demo.js';

const SAMPLE = `nama,harga,harga coret,gambar,link
Kaos Polos Cotton Combed 30s Hitam,45000,79000,https://contoh.com/kaos.jpg,https://shopee.co.id/...
Hoodie Oversize Fleece Navy,149000,,https://contoh.com/hoodie.jpg,`;

export default function ImportScreen({ onLoaded }) {
  const [url, setUrl] = useState('');
  const [state, setState] = useState({ loading: false, error: null, hint: null });
  const [tab, setTab] = useState('bookmarklet');
  const [paste, setPaste] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [backend, setBackend] = useState(null);
  const appUrl = useMemo(() => location.origin + location.pathname, []);
  const href = useMemo(() => bookmarkletHref(appUrl), [appUrl]);
  const target = detectSource(url.trim());
  const bmRef = useRef(null);
  // Set via the DOM: React refuses javascript: URLs in JSX.
  useEffect(() => {
    bmRef.current?.setAttribute('href', href);
  }, [href, tab]);

  useEffect(() => {
    hasBackend().then(setBackend);
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!url.trim()) return;
    setState({ loading: true, error: null, hint: null });
    try {
      const store = await fetchStore(url.trim());
      onLoaded(store);
    } catch (err) {
      setState({ loading: false, error: err.message, hint: err.hint });
      setTab(err.hint === 'nobackend' || err.hint === 'bookmarklet' ? 'bookmarklet' : tab);
    }
  }

  function doPaste() {
    setPasteError('');
    try {
      const t = detectSource(url.trim());
      onLoaded(importText(paste, t && t.source !== 'web' ? { source: t.source, url: t.url } : {}));
    } catch (e) {
      setPasteError(e.message);
    }
  }

  return (
    <div className="import">
      <section className="hero-import">
        <div className="eyebrow">Gratis · Tanpa daftar · Tanpa AI berbayar</div>
        <h1>
          Link toko <span className="tp">Tokopedia</span> atau <span className="sp">Shopee</span> kamu,
          <br />
          jadi <em>konten Instagram</em> &amp; <em>website toko</em>.
        </h1>
        <p className="lead">Tempel link toko atau produk. Etalase otomatis membuat desain post, caption + hashtag yang sesuai produkmu, dan website toko online siap pakai.</p>

        <form className="url-form" onSubmit={submit}>
          <div className={`url-input ${target ? `is-${target.source}` : ''}`}>
            <span className="src-ico" aria-hidden="true">{target?.source === 'tokopedia' ? '🟢' : target?.source === 'shopee' ? '🟠' : '🔗'}</span>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.tokopedia.com/namatoko  atau  https://shopee.co.id/namatoko"
              aria-label="Link toko atau produk"
              inputMode="url"
              autoFocus
            />
            <button className="btn primary lg" disabled={state.loading || !url.trim()}>
              {state.loading ? <span className="spinner" /> : null}
              {state.loading ? 'Mengambil data…' : 'Buat Konten →'}
            </button>
          </div>
          {target && target.source !== 'web' ? (
            <div className="url-hint">
              Terdeteksi: <b>{target.source === 'tokopedia' ? 'Tokopedia' : 'Shopee'}</b> · {target.kind === 'product' ? 'halaman produk' : target.kind === 'short' ? 'short link' : 'halaman toko'}
            </div>
          ) : null}
        </form>

        {state.error ? (
          <div className="alert" role="alert">
            <b>{state.error}</b>
            {state.hint === 'bookmarklet' || state.hint === 'nobackend' ? <span> Gunakan <b>Bookmarklet</b> di bawah — bekerja 100% karena berjalan di browser kamu sendiri.</span> : null}
          </div>
        ) : backend === false ? (
          <div className="note">Versi ini berjalan tanpa server, jadi pengambilan otomatis dari link tidak aktif. Pakai <b>Bookmarklet</b> (paling akurat) atau <b>Tempel data</b> di bawah.</div>
        ) : null}

        <div className="steps">
          <div><i>1</i>Ambil data toko</div>
          <div><i>2</i>Pilih produk &amp; atur info toko</div>
          <div><i>3</i>Unduh post, caption &amp; website</div>
        </div>
      </section>

      <section className="alt card">
        <div className="tabs" role="tablist">
          {[
            ['bookmarklet', '⚡ Bookmarklet (paling akurat)'],
            ['paste', '📋 Tempel data / CSV'],
            ['demo', '✨ Coba toko contoh'],
          ].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'bookmarklet' && (
          <div className="tab-body bm">
            <div>
              <h3>Ambil data langsung dari halaman Tokopedia/Shopee</h3>
              <ol>
                <li>
                  Seret tombol ini ke <b>bookmark bar</b> browser kamu (desktop):
                  <div className="bm-row">
                    <a className="bm-btn" ref={bmRef} onClick={(e) => { e.preventDefault(); alert('Jangan diklik di sini — seret (drag) tombol ini ke bookmark bar, lalu klik saat sedang membuka halaman toko Tokopedia/Shopee.'); }} draggable>
                      🛍️ Kirim ke Etalase
                    </a>
                    <span className="muted">← seret ke bookmark bar</span>
                  </div>
                </li>
                <li>Buka halaman <b>toko</b> atau <b>produk</b> kamu di Tokopedia / Shopee (boleh sambil login).</li>
                <li>Klik bookmark <b>“Kirim ke Etalase”</b>. Produk terbaca otomatis, lalu klik <b>Buka di Etalase</b>.</li>
              </ol>
              <p className="muted small">Bookmark bar tidak terlihat? Tekan <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd> (Mac: <kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>). Data hanya berpindah dari tab marketplace ke Etalase di browser kamu — tidak lewat server mana pun.</p>
            </div>
            <div className="bm-why">
              <b>Kenapa bookmarklet?</b>
              <p>Tokopedia & Shopee sering memblokir pengambilan data dari server. Bookmarklet membaca data persis seperti yang kamu lihat di browser — jadi selalu berhasil, gratis, dan datanya akurat (harga, diskon, terjual, rating).</p>
              <details>
                <summary>Pakai di HP?</summary>
                <p>Di HP, buka halaman toko lewat Chrome, salin daftar produk (nama & harga) ke tab <b>Tempel data</b>, atau buka Etalase dari laptop untuk hasil terbaik.</p>
              </details>
            </div>
          </div>
        )}

        {tab === 'paste' && (
          <div className="tab-body">
            <p className="muted">Tempel salah satu: hasil <b>Salin data</b> dari bookmarklet, tabel dari Excel/Google Sheets (kolom <code>nama</code> &amp; <code>harga</code> wajib; opsional <code>harga coret</code>, <code>gambar</code>, <code>link</code>, <code>terjual</code>, <code>rating</code>, <code>deskripsi</code>), atau satu produk per baris seperti <code>Kaos Polos Hitam - Rp45.000 - https://link-foto.jpg</code>.</p>
            <textarea className="input mono" rows={8} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={SAMPLE} />
            {pasteError ? <div className="alert">{pasteError}</div> : null}
            <div className="btn-row">
              <button className="btn primary" onClick={doPaste} disabled={!paste.trim()}>Lanjut →</button>
              <button className="btn ghost" onClick={() => setPaste(SAMPLE)}>Isi contoh format</button>
            </div>
          </div>
        )}

        {tab === 'demo' && (
          <div className="tab-body demo">
            <div>
              <h3>Lihat hasilnya dulu</h3>
              <p className="muted">Coba semua fitur dengan toko contoh <b>“Kopi Senja Roastery”</b> (data & gambar ilustrasi, bukan toko sungguhan).</p>
            </div>
            <button className="btn primary lg" onClick={() => onLoaded(demoStore())}>Buka toko contoh →</button>
          </div>
        )}
      </section>

      <section className="features">
        {[
          ['🎨', '5 template post + katalog', 'Feed 1:1, 4:5 dan Story 9:16. Warna otomatis menyesuaikan foto produk.'],
          ['✍️', 'Caption presisi', 'Disusun dari data asli: bahan, ukuran, isi, diskon, terjual & rating. 4 gaya bahasa.'],
          ['#️⃣', 'Hashtag relevan', 'Kombinasi hashtag produk, kategori, kota, dan marketplace — maksimal 15.'],
          ['🌐', 'Website toko 1 file', 'Cepat, SEO-ready, tombol beli ke marketplace & pesan via WhatsApp. 5 tema.'],
        ].map(([i, t, d]) => (
          <div className="feature" key={t}>
            <span>{i}</span>
            <b>{t}</b>
            <p>{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
