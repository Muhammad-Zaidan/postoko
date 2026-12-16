import { useEffect, useMemo, useState } from 'react';
import ImportScreen from './components/ImportScreen.jsx';
import PostStudio from './components/PostStudio.jsx';
import SiteStudio from './components/SiteStudio.jsx';
import { StorePanel, ProductList } from './components/Sidebar.jsx';
import Img from './components/Img.jsx';
import Logo from './components/Logo.jsx';
import { useToast } from './components/Toast.jsx';
import { readImportHash } from './lib/bookmarklet.js';
import { normalizeStore, formatCount } from './lib/normalize.js';

const KEY = 'postoko:v1';
const DEFAULT_POST = { template: 'sorot', format: 'portrait', colorMode: 'auto', color: '#f97316', tone: 'santai' };
const DEFAULT_SITE = { theme: 'modern', accentMode: 'auto', accent: '#f97316', headline: '', about: '', optimize: true };
const MARKET = { tokopedia: 'Tokopedia', shopee: 'Shopee' };

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

const initialSelection = (store) => new Set(store.products.slice(0, 12).map((p) => p.id));

export default function App() {
  const saved = useMemo(load, []);
  const [store, setStoreRaw] = useState(saved?.store || null);
  const [selected, setSelected] = useState(() => new Set(saved?.selected || []));
  const [tab, setTab] = useState(saved?.tab || 'post');
  const [postSettings, setPostSettings] = useState({ ...DEFAULT_POST, ...saved?.post });
  const [siteSettings, setSiteSettings] = useState({ ...DEFAULT_SITE, ...saved?.site });
  const [panelOpen, setPanelOpen] = useState(false);
  const toast = useToast();

  function loadStore(s) {
    setStoreRaw(s);
    setSelected(initialSelection(s));
    setSiteSettings((x) => ({ ...x, headline: '', about: '' }));
    window.scrollTo(0, 0);
    toast(`${s.products.length} produk dari ${s.name} berhasil dimuat ✓`);
  }

  // Bookmarklet hand-off: #import=<data>
  useEffect(() => {
    const data = readImportHash();
    if (data) {
      history.replaceState(null, '', location.pathname + location.search);
      const s = normalizeStore(data);
      if (s.products.length) loadStore(s);
      else toast('Data dari bookmarklet kosong. Coba di halaman toko/produk.', 'error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ store, selected: [...selected], tab, post: postSettings, site: siteSettings }));
    } catch {
      /* storage full or blocked — the app still works, just won't remember */
    }
  }, [store, selected, tab, postSettings, siteSettings]);

  const chosen = useMemo(() => (store ? store.products.filter((p) => selected.has(p.id)) : []), [store, selected]);

  return (
    <div className="app">
      <header className="appbar">
        <button className="logo-btn" onClick={() => store && confirm('Mulai dengan toko lain? Perubahan pada toko ini akan diganti.') && setStoreRaw(null)}>
          <Logo size={32} />
          <span>post<b>oko</b></span>
        </button>
        {store ? (
          <>
            <div className="store-chip">
              <Img src={store.avatar} width={80} className="store-ava" alt="" fallback={store.name[0]} />
              <div>
                <b>{store.name}</b>
                <small>
                  {[MARKET[store.source], `${store.products.length} produk`, store.rating ? `★ ${String(store.rating).replace('.', ',')}` : '', store.followers ? `${formatCount(store.followers)} pengikut` : ''].filter(Boolean).join(' · ')}
                </small>
              </div>
            </div>
            <nav className="maintabs" role="tablist">
              <button role="tab" aria-selected={tab === 'post'} className={tab === 'post' ? 'on' : ''} onClick={() => setTab('post')}>📸 Post & Caption</button>
              <button role="tab" aria-selected={tab === 'site'} className={tab === 'site' ? 'on' : ''} onClick={() => setTab('site')}>🌐 Website</button>
            </nav>
            <button className="btn ghost sm panel-toggle" onClick={() => setPanelOpen((v) => !v)}>☰ Produk ({selected.size})</button>
          </>
        ) : (
          <a className="gh" href="https://github.com/Muhammad-Zaidan/postoko" target="_blank" rel="noreferrer">GitHub</a>
        )}
      </header>

      {!store ? (
        <ImportScreen onLoaded={loadStore} />
      ) : (
        <div className="workspace">
          <aside className={`sidebar ${panelOpen ? 'open' : ''}`}>
            <ProductList store={store} setStore={setStoreRaw} selected={selected} setSelected={setSelected} />
            <StorePanel store={store} setStore={setStoreRaw} />
            <button className="btn ghost full" onClick={() => confirm('Ganti toko? Data toko ini akan diganti.') && setStoreRaw(null)}>↺ Ganti toko / link lain</button>
          </aside>
          {panelOpen ? <div className="scrim" onClick={() => setPanelOpen(false)} /> : null}
          <main className="main">
            {tab === 'post' ? (
              <PostStudio store={store} products={chosen} settings={postSettings} setSettings={setPostSettings} />
            ) : (
              <SiteStudio store={store} products={chosen} settings={siteSettings} setSettings={setSiteSettings} />
            )}
          </main>
        </div>
      )}
    </div>
  );
}
