import { useEffect, useMemo, useState } from 'react';
import { buildSite } from '../lib/site/buildSite.js';
import { SITE_THEMES } from '../lib/site/themes.js';
import { siteCopy } from '../lib/copy/captions.js';
import { PRESET_COLORS, extractAccent } from '../lib/palette.js';
import { imgSrc } from '../lib/api.js';
import { download, zipFiles, slug } from '../lib/exporter.js';
import { useToast } from './Toast.jsx';

const GUIDE = (name) => `CARA MEMBUAT WEBSITE ${name.toUpperCase()} ONLINE (GRATIS)
=========================================================

Pilihan 1 — Netlify Drop (paling mudah, 1 menit)
  1. Buka https://app.netlify.com/drop
  2. Seret (drag) folder hasil ekstrak ZIP ini ke halaman tersebut.
  3. Selesai! Kamu langsung dapat link seperti https://nama-acak.netlify.app
     (buat akun gratis supaya link permanen & bisa diganti namanya).

Pilihan 2 — GitHub Pages
  1. Buat repository baru di GitHub, upload file index.html.
  2. Settings → Pages → Source: "Deploy from a branch" → main → Save.
  3. Website online di https://<username>.github.io/<nama-repo>/

Pilihan 3 — Vercel
  1. Buka https://vercel.com/new, pilih "Deploy" lalu upload folder ini.

Tips:
  • Pasang link website di bio Instagram kamu.
  • Bagikan link produk langsung: tambahkan #produk-<id> di akhir link
    (tombol "Bagikan produk" di website sudah otomatis membuat link ini).
  • Ingin mengubah isi? Buat ulang di Etalase lalu unggah lagi file index.html.
`;

export default function SiteStudio({ store, products, settings, setSettings }) {
  const toast = useToast();
  const [device, setDevice] = useState('desktop');
  const [autoAccent, setAutoAccent] = useState(null);
  const copy = useMemo(() => siteCopy(store, products), [store, products]);
  const set = (k) => (v) => setSettings((s) => ({ ...s, [k]: v }));
  const theme = SITE_THEMES.find((t) => t.id === settings.theme) || SITE_THEMES[0];

  const heroProduct = useMemo(() => [...products].sort((a, b) => b.sold - a.sold)[0], [products]);
  useEffect(() => {
    let alive = true;
    if (settings.accentMode === 'auto' && heroProduct?.image) {
      extractAccent(imgSrc(heroProduct.image, 120)).then((c) => alive && setAutoAccent(c));
    }
    return () => {
      alive = false;
    };
  }, [heroProduct?.image, settings.accentMode]);

  const accent = settings.accentMode === 'auto' ? autoAccent || theme.accent : settings.accentMode === 'theme' ? theme.accent : settings.accent;
  const html = useMemo(
    () =>
      products.length
        ? buildSite(store, products, {
            theme: settings.theme,
            accent,
            headline: settings.headline.trim(),
            about: settings.about.trim(),
            optimizeImages: settings.optimize,
          })
        : '',
    [store, products, settings, accent],
  );
  const [srcDoc, setSrcDoc] = useState(html);
  useEffect(() => {
    const t = setTimeout(() => setSrcDoc(html), 250);
    return () => clearTimeout(t);
  }, [html]);

  if (!products.length) return <div className="empty-state">Pilih minimal satu produk di panel kiri untuk membuat website.</div>;

  const kb = (new Blob([html]).size / 1024).toFixed(0);

  return (
    <div className="studio site-studio">
      <div className="controls card">
        <div className="control">
          <label>Tema</label>
          <div className="theme-grid">
            {SITE_THEMES.map((t) => (
              <button key={t.id} className={`theme-btn ${settings.theme === t.id ? 'on' : ''}`} onClick={() => set('theme')(t.id)}>
                <span className="theme-chip" style={{ background: t.vars.bg, borderColor: t.vars.border }}>
                  <i style={{ background: t.accent }} />
                  <i style={{ background: t.vars.text }} />
                </span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="control">
          <label>Warna utama</label>
          <div className="swatches">
            <button className={`swatch auto ${settings.accentMode === 'auto' ? 'on' : ''}`} onClick={() => set('accentMode')('auto')} title="Ambil dari foto produk terlaris">Auto</button>
            <button className={`swatch auto ${settings.accentMode === 'theme' ? 'on' : ''}`} onClick={() => set('accentMode')('theme')} title="Warna bawaan tema">Tema</button>
            {PRESET_COLORS.map((c) => (
              <button key={c} className={`swatch ${settings.accentMode === 'fixed' && settings.accent === c ? 'on' : ''}`} style={{ background: c }} aria-label={`Warna ${c}`} onClick={() => setSettings((s) => ({ ...s, accentMode: 'fixed', accent: c }))} />
            ))}
            <label className="swatch custom" title="Warna kustom">
              <input type="color" value={settings.accent} onChange={(e) => setSettings((s) => ({ ...s, accentMode: 'fixed', accent: e.target.value }))} />
            </label>
          </div>
        </div>
        <div className="control">
          <label htmlFor="site-headline">Judul utama</label>
          <input id="site-headline" className="input" value={settings.headline} placeholder={copy.headline} onChange={(e) => set('headline')(e.target.value)} maxLength={80} />
        </div>
        <div className="control">
          <label htmlFor="site-about">Tentang toko</label>
          <textarea id="site-about" className="input" rows={4} value={settings.about} placeholder={copy.about} onChange={(e) => set('about')(e.target.value)} maxLength={1200} />
        </div>
        <label className="check">
          <input type="checkbox" checked={settings.optimize} onChange={(e) => set('optimize')(e.target.checked)} />
          <span>Optimasi gambar (WebP via CDN gratis wsrv.nl — website jauh lebih cepat)</span>
        </label>
        <div className="control end btn-col">
          <button className="btn primary" onClick={() => download(html, 'index.html', 'text/html')}>⬇ Unduh index.html <small>{kb} KB</small></button>
          <button
            className="btn"
            onClick={async () => {
              download(await zipFiles([{ name: `${slug(store.name)}/index.html`, data: html }, { name: `${slug(store.name)}/CARA-ONLINE.txt`, data: GUIDE(store.name) }]), `${slug(store.name)}-website.zip`);
              toast('ZIP siap. Baca CARA-ONLINE.txt untuk online-kan gratis ✓');
            }}
          >
            📦 Unduh ZIP + panduan online
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
              window.open(url, '_blank');
              setTimeout(() => URL.revokeObjectURL(url), 60000);
            }}
          >
            ↗ Buka di tab baru
          </button>
        </div>
        <details className="guide">
          <summary>Cara online-kan website (gratis)</summary>
          <ol>
            <li>Klik <b>Unduh ZIP</b>, lalu ekstrak.</li>
            <li>Buka <a href="https://app.netlify.com/drop" target="_blank" rel="noreferrer">app.netlify.com/drop</a>.</li>
            <li>Seret folder hasil ekstrak ke halaman itu — website langsung online.</li>
            <li>Pasang link-nya di bio Instagram. 🎉</li>
          </ol>
        </details>
      </div>

      <div className="preview-pane">
        <div className="preview-bar">
          <div className="dots"><i /><i /><i /></div>
          <span className="url">{slug(store.name)}.netlify.app</span>
          <div className="seg small">
            <button className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')}>🖥 Desktop</button>
            <button className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')}>📱 HP</button>
          </div>
        </div>
        <div className={`preview-stage ${device}`}>
          <iframe title="Pratinjau website" srcDoc={srcDoc} sandbox="allow-scripts allow-popups allow-modals" />
        </div>
      </div>
    </div>
  );
}
