import Img from './Img.jsx';
import { formatRupiah, formatCount } from '../lib/normalize.js';
import { shortName } from '../lib/copy/attributes.js';

// All posts are laid out at their real export size (1080 px wide) and scaled
// down for preview with CSS transforms, so the PNG is pixel-perfect.

export const FORMATS = [
  { id: 'portrait', label: 'Feed 4:5', w: 1080, h: 1350 },
  { id: 'square', label: 'Feed 1:1', w: 1080, h: 1080 },
  { id: 'story', label: 'Story 9:16', w: 1080, h: 1920 },
];

export const TEMPLATES = [
  { id: 'sorot', label: 'Sorot', hint: 'Foto penuh, elegan' },
  { id: 'promo', label: 'Promo', hint: 'Diskon mencolok' },
  { id: 'detail', label: 'Detail', hint: 'Foto + keunggulan' },
  { id: 'bukti', label: 'Bukti Sosial', hint: 'Rating & terjual' },
  { id: 'minimal', label: 'Minimal', hint: 'Bersih & premium' },
];

function Handle({ store }) {
  const handle = store.instagram ? '@' + String(store.instagram).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '') : store.name;
  return (
    <div className="pt-handle">
      {store.avatar ? <Img src={store.avatar} width={120} className="pt-avatar" alt="" /> : <span className="pt-avatar pt-avatar-txt">{(store.name || '?')[0]}</span>}
      <span>{handle}</span>
    </div>
  );
}

function Price({ p, big = 76 }) {
  return (
    <div className="pt-price" style={{ fontSize: big }}>
      {formatRupiah(p.price)}
      {p.originalPrice ? <s style={{ fontSize: Math.round(big * 0.5) }}>{formatRupiah(p.originalPrice)}</s> : null}
    </div>
  );
}

function Sorot({ p, store, t, fmt }) {
  return (
    <div className="pt pt-sorot">
      {fmt.id !== 'square' ? <Img src={p.image} className="pt-cover-bg" alt="" width={400} /> : null}
      <Img src={p.image} className="pt-cover" alt={t.name} />
      <div className="pt-shade" />
      <div className="pt-top">
        <Handle store={store} />
        {t.badge ? <div className="pt-badge-round">{t.badge}</div> : null}
      </div>
      <div className="pt-bottom">
        <div className="pt-kicker">{t.kicker}</div>
        <h1 className="pt-name" style={{ fontSize: t.name.length > 28 ? 62 : 74 }}>{t.name}</h1>
        <Price p={p} big={fmt.id === 'square' ? 66 : 80} />
        {t.proof ? <div className="pt-proof">{t.proof}</div> : null}
      </div>
    </div>
  );
}

function Promo({ p, store, t, fmt }) {
  const disc = p.discount >= 5;
  return (
    <div className="pt pt-promo">
      <div className="pt-blob b1" />
      <div className="pt-blob b2" />
      <div className="pt-promo-head">
        <Handle store={store} />
        <div className="pt-promo-title">{disc ? 'PROMO' : 'SPESIAL'}<br /><span>{disc ? 'HEMAT' : 'BUAT KAMU'}</span></div>
      </div>
      <div className="pt-promo-photo">
        <Img src={p.image} className="pt-fill" alt={t.name} />
        <div className="pt-sticker">{disc ? <><small>DISKON</small>{p.discount}%</> : <><small>HARGA</small>{formatRupiahShort(p.price)}</>}</div>
      </div>
      <div className="pt-promo-foot">
        <h1 className="pt-name" style={{ fontSize: t.name.length > 28 ? 52 : 60 }}>{t.name}</h1>
        <div className="pt-row">
          <Price p={p} big={fmt.id === 'square' ? 60 : 72} />
          <div className="pt-cta">Order sekarang →</div>
        </div>
      </div>
    </div>
  );
}

function Detail({ p, store, t }) {
  return (
    <div className="pt pt-detail">
      <div className="pt-detail-photo">
        <Img src={p.image} className="pt-fill" alt={t.name} />
        {t.badge ? <div className="pt-badge-tag">{t.badge}</div> : null}
      </div>
      <div className="pt-detail-body">
        <div className="pt-kicker dark">{t.kicker}</div>
        <h1 className="pt-name" style={{ fontSize: t.name.length > 28 ? 54 : 62 }}>{t.name}</h1>
        <ul className="pt-points">
          {t.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <div className="pt-row">
          <Price p={p} big={64} />
          <Handle store={store} />
        </div>
      </div>
    </div>
  );
}

function Bukti({ p, store, t }) {
  const stars = p.rating ? Math.round(p.rating) : 5;
  const headline = p.sold >= 10 ? `${formatCount(p.sold)}+` : p.reviews >= 3 ? `${formatCount(p.reviews)}` : '★';
  const label = p.sold >= 10 ? 'pembeli sudah checkout' : p.reviews >= 3 ? 'ulasan pembeli' : 'favorit pelanggan';
  return (
    <div className="pt pt-bukti">
      <div className="pt-glow" />
      <div className="pt-top"><Handle store={store} /></div>
      <div className="pt-bukti-num">{headline}</div>
      <div className="pt-bukti-label">{label}</div>
      {p.rating ? (
        <div className="pt-stars">
          {'★★★★★'.slice(0, stars)}
          <span className="dim">{'★★★★★'.slice(stars)}</span> <b>{String(p.rating).replace('.', ',')}</b>
        </div>
      ) : null}
      <div className="pt-bukti-photo">
        <Img src={p.image} className="pt-fill" alt={t.name} />
      </div>
      <div className="pt-bukti-foot">
        <div className="pt-bukti-name">{t.name}</div>
        <Price p={p} big={60} />
      </div>
    </div>
  );
}

function Minimal({ p, store, t }) {
  return (
    <div className="pt pt-minimal">
      <div className="pt-minimal-cat">{t.category.label}</div>
      <div className="pt-minimal-photo">
        <Img src={p.image} className="pt-fill" alt={t.name} />
      </div>
      <h1 className="pt-minimal-name">{t.name}</h1>
      <div className="pt-minimal-price">
        {formatRupiah(p.price)}
        {p.originalPrice ? <s>{formatRupiah(p.originalPrice)}</s> : null}
      </div>
      <div className="pt-minimal-foot"><Handle store={store} /></div>
    </div>
  );
}

export function CatalogPost({ products, store, title }) {
  const list = products.slice(0, 4);
  return (
    <div className="pt pt-katalog">
      <div className="pt-katalog-head">
        <Handle store={store} />
        <h1>{title}</h1>
      </div>
      <div className={`pt-katalog-grid n${list.length}`}>
        {list.map((p) => (
          <div className="pt-katalog-item" key={p.id}>
            <div className="pt-katalog-img">
              <Img src={p.image} className="pt-fill" alt="" width={600} />
              {p.discount ? <span className="pt-mini-badge">-{p.discount}%</span> : null}
            </div>
            <div className="pt-katalog-name">{shortName(p.name, 34)}</div>
            <div className="pt-katalog-price">{formatRupiah(p.price)}</div>
          </div>
        ))}
      </div>
      <div className="pt-katalog-foot">Geser untuk lihat detail →</div>
    </div>
  );
}

function formatRupiahShort(n) {
  if (n >= 1e6) return `${(Math.floor(n / 1e5) / 10).toString().replace('.', ',')}jt`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}rb`;
  return String(n);
}

const MAP = { sorot: Sorot, promo: Promo, detail: Detail, bukti: Bukti, minimal: Minimal };

export function ProductPost({ template, ...props }) {
  const C = MAP[template] || Sorot;
  return <C {...props} />;
}
