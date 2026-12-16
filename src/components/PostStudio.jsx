import { useEffect, useMemo, useRef, useState } from 'react';
import { FORMATS, TEMPLATES, ProductPost, CatalogPost } from './PostTemplates.jsx';
import { TONES, productCaption, catalogCaption, postTexts } from '../lib/copy/captions.js';
import { detectStoreCategory } from '../lib/copy/categories.js';
import { extractAccent, accentVars, PRESET_COLORS } from '../lib/palette.js';
import { imgSrc } from '../lib/api.js';
import { nodeToPng, download, zipFiles, slug, copyText } from '../lib/exporter.js';
import { useToast } from './Toast.jsx';

const previewWidth = () => Math.max(220, Math.min(340, (typeof window === 'undefined' ? 1200 : window.innerWidth) - 66));

function usePreviewWidth() {
  const [w, setW] = useState(previewWidth);
  useEffect(() => {
    const on = () => setW(previewWidth());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return w;
}

function useAccent(product, mode, fixed) {
  const [auto, setAuto] = useState(null);
  useEffect(() => {
    let alive = true;
    if (mode === 'auto' && product?.image) {
      extractAccent(imgSrc(product.image, 120)).then((c) => alive && setAuto(c));
    }
    return () => {
      alive = false;
    };
  }, [product?.image, mode]);
  return mode === 'auto' ? auto || fixed : fixed;
}

function Frame({ fmt, accent, frameRef, children }) {
  const width = usePreviewWidth();
  const scale = width / fmt.w;
  return (
    <div className="post-preview" style={{ width, height: fmt.h * scale }}>
      <div
        ref={frameRef}
        className="post-frame"
        data-format={fmt.id}
        style={{ height: fmt.h, transform: `scale(${scale})`, transformOrigin: 'top left', ...accentVars(accent) }}
      >
        {children}
      </div>
    </div>
  );
}

function CaptionBox({ value, onChange, onCopy, onShuffle, hashtags }) {
  return (
    <div className="caption">
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={9} aria-label="Caption" spellCheck={false} />
      <div className="caption-meta">
        <span>{value.length.toLocaleString('id-ID')}/2.200 karakter · {hashtags} hashtag</span>
      </div>
      <div className="btn-row">
        <button className="btn sm" onClick={onCopy}>📋 Salin caption</button>
        <button className="btn sm ghost" onClick={onShuffle} title="Buat variasi kalimat lain">🎲 Variasi lain</button>
      </div>
    </div>
  );
}

function ProductPostCard({ product, store, settings, registerExport }) {
  const fmt = FORMATS.find((f) => f.id === settings.format);
  const accent = useAccent(product, settings.colorMode, settings.color);
  const [variant, setVariant] = useState(0);
  const [edited, setEdited] = useState(null);
  const ref = useRef(null);
  const toast = useToast();
  const texts = useMemo(() => postTexts(product, store, variant), [product, store, variant]);
  const cap = useMemo(() => productCaption(product, store, { tone: settings.tone, variant }), [product, store, settings.tone, variant]);
  useEffect(() => setEdited(null), [settings.tone, product]);
  const caption = edited ?? cap.full;
  const fileBase = `${slug(store.name)}-${slug(texts.name)}-${settings.template}-${fmt.id}`;

  useEffect(
    () =>
      registerExport(product.id, async () => ({
        png: await nodeToPng(ref.current, fmt.w, fmt.h),
        name: fileBase,
        caption,
      })),
    [registerExport, product.id, fmt, fileBase, caption],
  );

  const [busy, setBusy] = useState(false);
  async function savePng() {
    setBusy(true);
    try {
      download(await nodeToPng(ref.current, fmt.w, fmt.h), `${fileBase}.png`);
    } catch (e) {
      toast(`Gagal mengunduh: ${e.message}`, 'error');
    }
    setBusy(false);
  }

  return (
    <article className="post-card">
      <Frame fmt={fmt} accent={accent} frameRef={ref}>
        <ProductPost template={settings.template} p={product} store={store} t={texts} fmt={fmt} />
      </Frame>
      <div className="post-side">
        <div className="post-title">
          <b>{texts.name}</b>
          <span className="pill">{cap.category.emoji} {cap.category.label}</span>
        </div>
        <CaptionBox
          value={caption}
          hashtags={cap.hashtags.length}
          onChange={setEdited}
          onCopy={async () => toast((await copyText(caption)) ? 'Caption disalin ✓' : 'Gagal menyalin', 'ok')}
          onShuffle={() => {
            setEdited(null);
            setVariant((v) => v + 1);
          }}
        />
        <button className="btn primary" onClick={savePng} disabled={busy}>
          {busy ? 'Menyiapkan…' : '⬇ Unduh PNG'} <small>{fmt.w}×{fmt.h}</small>
        </button>
      </div>
    </article>
  );
}

function CatalogCard({ products, store, settings, registerExport, page }) {
  const fmt = FORMATS.find((f) => f.id === settings.format);
  const accent = useAccent(products[0], settings.colorMode, settings.color);
  const [variant, setVariant] = useState(0);
  const [edited, setEdited] = useState(null);
  const ref = useRef(null);
  const toast = useToast();
  const cat = detectStoreCategory(products);
  const titles = ['Produk Terlaris', 'Koleksi Favorit', 'Wajib Punya', `Pilihan ${cat.label}`];
  const title = titles[(variant + page) % titles.length];
  const cap = useMemo(() => catalogCaption(store, products, { tone: settings.tone, variant: variant + page * 7 }), [store, products, settings.tone, variant, page]);
  useEffect(() => setEdited(null), [settings.tone, products]);
  const caption = edited ?? cap.full;
  const fileBase = `${slug(store.name)}-katalog-${page + 1}-${fmt.id}`;
  useEffect(
    () => registerExport(`katalog-${page}`, async () => ({ png: await nodeToPng(ref.current, fmt.w, fmt.h), name: fileBase, caption })),
    [registerExport, page, fmt, fileBase, caption],
  );
  return (
    <article className="post-card">
      <Frame fmt={fmt} accent={accent} frameRef={ref}>
        <CatalogPost products={products} store={store} title={title} />
      </Frame>
      <div className="post-side">
        <div className="post-title"><b>Katalog {page + 1}</b><span className="pill">{products.length} produk</span></div>
        <CaptionBox
          value={caption}
          hashtags={cap.hashtags.length}
          onChange={setEdited}
          onCopy={async () => toast((await copyText(caption)) ? 'Caption disalin ✓' : 'Gagal menyalin', 'ok')}
          onShuffle={() => {
            setEdited(null);
            setVariant((v) => v + 1);
          }}
        />
        <button className="btn primary" onClick={async () => download(await nodeToPng(ref.current, fmt.w, fmt.h), `${fileBase}.png`)}>
          ⬇ Unduh PNG <small>{fmt.w}×{fmt.h}</small>
        </button>
      </div>
    </article>
  );
}

function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="radio" aria-checked={value === o.id} className={value === o.id ? 'on' : ''} onClick={() => onChange(o.id)} title={o.hint}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function PostStudio({ store, products, settings, setSettings }) {
  const exporters = useRef(new Map());
  const registerExport = useMemo(
    () => (id, fn) => {
      exporters.current.set(id, fn);
      return () => {
        if (exporters.current.get(id) === fn) exporters.current.delete(id);
      };
    },
    [],
  );
  const [zipping, setZipping] = useState(null);
  const toast = useToast();
  const set = (k) => (v) => setSettings((s) => ({ ...s, [k]: v }));
  const isCatalog = settings.template === 'katalog';
  const pages = useMemo(() => {
    const out = [];
    for (let i = 0; i < products.length; i += 4) out.push(products.slice(i, i + 4));
    return out;
  }, [products]);
  const ids = isCatalog ? pages.map((_, i) => `katalog-${i}`) : products.map((p) => p.id);

  async function downloadAll() {
    const files = [];
    const captions = [];
    for (let i = 0; i < ids.length; i++) {
      setZipping(`${i + 1}/${ids.length}`);
      const fn = exporters.current.get(ids[i]);
      if (!fn) continue;
      try {
        const { png, name, caption } = await fn();
        const n = `${String(i + 1).padStart(2, '0')}-${name}`;
        files.push({ name: `${n}.png`, data: png });
        captions.push(`=== ${n}.png ===\n\n${caption}\n`);
      } catch (e) {
        captions.push(`=== Gagal: ${ids[i]} (${e.message}) ===\n`);
      }
    }
    files.push({ name: 'caption.txt', data: captions.join('\n\n') });
    download(await zipFiles(files), `${slug(store.name)}-instagram.zip`);
    setZipping(null);
    toast(`${files.length - 1} post diunduh ✓`, 'ok');
  }

  if (!products.length) return <div className="empty-state">Pilih minimal satu produk di panel kiri untuk membuat post.</div>;

  return (
    <div className="studio">
      <div className="controls card">
        <div className="control">
          <label>Template</label>
          <Segmented options={[...TEMPLATES, { id: 'katalog', label: 'Katalog', hint: '4 produk dalam 1 post' }]} value={settings.template} onChange={set('template')} label="Template" />
        </div>
        <div className="control">
          <label>Ukuran</label>
          <Segmented options={FORMATS} value={settings.format} onChange={set('format')} label="Ukuran" />
        </div>
        <div className="control">
          <label>Warna</label>
          <div className="swatches">
            <button className={`swatch auto ${settings.colorMode === 'auto' ? 'on' : ''}`} onClick={() => set('colorMode')('auto')} title="Ambil warna dari foto produk">
              Auto
            </button>
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${settings.colorMode === 'fixed' && settings.color === c ? 'on' : ''}`}
                style={{ background: c }}
                aria-label={`Warna ${c}`}
                onClick={() => setSettings((s) => ({ ...s, colorMode: 'fixed', color: c }))}
              />
            ))}
            <label className="swatch custom" title="Warna kustom">
              <input type="color" value={settings.color} onChange={(e) => setSettings((s) => ({ ...s, colorMode: 'fixed', color: e.target.value }))} />
            </label>
          </div>
        </div>
        <div className="control">
          <label>Gaya caption</label>
          <Segmented options={TONES} value={settings.tone} onChange={set('tone')} label="Gaya caption" />
        </div>
        <div className="control end">
          <button className="btn primary" onClick={downloadAll} disabled={!!zipping}>
            {zipping ? `Membuat ${zipping}…` : `⬇ Unduh semua (${ids.length}) · ZIP`}
          </button>
        </div>
      </div>

      <div className="post-list">
        {isCatalog
          ? pages.map((pg, i) => <CatalogCard key={i} page={i} products={pg} store={store} settings={settings} registerExport={registerExport} />)
          : products.map((p) => <ProductPostCard key={p.id} product={p} store={store} settings={settings} registerExport={registerExport} />)}
      </div>
    </div>
  );
}
