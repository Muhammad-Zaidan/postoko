import { useEffect, useRef, useState } from 'react';
import Img from './Img.jsx';
import { formatRupiah, formatCount, normalizeProduct } from '../lib/normalize.js';
import { shortName } from '../lib/copy/attributes.js';

function Field({ label, hint, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input className="input" {...props} />
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function StorePanel({ store, setStore }) {
  const set = (k) => (e) => setStore((s) => ({ ...s, [k]: e.target.value }));
  return (
    <div className="panel">
      <h3>Info toko</h3>
      <Field label="Nama toko" value={store.name} onChange={set('name')} maxLength={60} />
      <Field label="WhatsApp" value={store.whatsapp} onChange={set('whatsapp')} placeholder="0812xxxxxxx" inputMode="tel" hint="Muncul di caption & tombol pesan di website" />
      <Field label="Instagram" value={store.instagram} onChange={set('instagram')} placeholder="@namatoko" hint="Ditampilkan di desain post" />
      <Field label="Kota" value={store.location} onChange={set('location')} placeholder="Bandung" />
      <Field label="Tagline (opsional)" value={store.tagline} onChange={set('tagline')} placeholder="Judul website otomatis bila kosong" maxLength={80} />
    </div>
  );
}

export function ProductEditor({ product, onSave, onClose, onDelete }) {
  const ref = useRef(null);
  const [f, setF] = useState(() => ({
    name: product.name,
    price: product.price || '',
    originalPrice: product.originalPrice || '',
    image: product.image,
    url: product.url,
    sold: product.sold || '',
    rating: product.rating || '',
    stock: product.stock ?? '',
    description: product.description,
  }));
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  function save(e) {
    e.preventDefault();
    onSave(normalizeProduct({ ...product, ...f, images: f.image === product.image ? product.images : [f.image], discount: 0, stock: f.stock === '' ? null : f.stock }));
  }
  return (
    <dialog ref={ref} className="modal" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <form onSubmit={save} className="modal-body">
        <div className="modal-head">
          <h3>{product.isNew ? 'Tambah produk' : 'Edit produk'}</h3>
          <button type="button" className="icon-btn" onClick={() => ref.current.close()} aria-label="Tutup">✕</button>
        </div>
        <div className="editor-grid">
          <div className="editor-img">
            <Img src={f.image} width={400} alt="" />
          </div>
          <div className="editor-fields">
            <Field label="Nama produk" value={f.name} onChange={set('name')} required />
            <div className="two">
              <Field label="Harga (Rp)" value={f.price} onChange={set('price')} inputMode="numeric" required />
              <Field label="Harga coret (Rp)" value={f.originalPrice} onChange={set('originalPrice')} inputMode="numeric" placeholder="opsional" />
            </div>
            <div className="three">
              <Field label="Terjual" value={f.sold} onChange={set('sold')} inputMode="numeric" />
              <Field label="Rating" value={f.rating} onChange={set('rating')} inputMode="decimal" placeholder="4.9" />
              <Field label="Stok" value={f.stock} onChange={set('stock')} inputMode="numeric" />
            </div>
          </div>
        </div>
        <Field label="Link foto" value={f.image} onChange={set('image')} placeholder="https://…" />
        <Field label="Link produk (Tokopedia/Shopee)" value={f.url} onChange={set('url')} placeholder="https://…" />
        <label className="field">
          <span>Deskripsi (opsional)</span>
          <textarea className="input" rows={3} value={f.description} onChange={set('description')} />
        </label>
        <div className="btn-row spread">
          {onDelete ? <button type="button" className="btn ghost danger" onClick={onDelete}>Hapus produk</button> : <span />}
          <div className="btn-row">
            <button type="button" className="btn ghost" onClick={() => ref.current.close()}>Batal</button>
            <button className="btn primary">Simpan</button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

export function ProductList({ store, setStore, selected, setSelected }) {
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState('');
  const list = store.products.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  const all = store.products.length > 0 && store.products.every((p) => selected.has(p.id));
  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Produk <span className="muted">({selected.size}/{store.products.length} dipilih)</span></h3>
        <button className="link-btn" onClick={() => setSelected(all ? new Set() : new Set(store.products.map((p) => p.id)))}>
          {all ? 'Hapus pilihan' : 'Pilih semua'}
        </button>
      </div>
      {store.products.length > 8 ? <input className="input sm" placeholder="Cari produk…" value={q} onChange={(e) => setQ(e.target.value)} /> : null}
      <ul className="plist">
        {list.map((p) => (
          <li key={p.id} className={selected.has(p.id) ? 'on' : ''}>
            <label className="pcheck">
              <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} aria-label={`Pilih ${p.name}`} />
            </label>
            <button className="pitem" onClick={() => toggle(p.id)}>
              <Img src={p.image} width={120} className="pthumb" alt="" />
              <span className="pinfo">
                <span className="pname">{shortName(p.name, 46)}</span>
                <span className="pprice">
                  {formatRupiah(p.price)}
                  {p.discount ? <em>-{p.discount}%</em> : null}
                  {p.sold ? <small>{formatCount(p.sold)} terjual</small> : null}
                </span>
              </span>
            </button>
            <button className="icon-btn" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`} title="Edit">✎</button>
          </li>
        ))}
      </ul>
      <button className="btn ghost full" onClick={() => setEditing({ ...normalizeProduct({ name: '', price: 0 }), name: '', isNew: true })}>+ Tambah produk manual</button>

      {editing ? (
        <ProductEditor
          product={editing}
          onClose={() => setEditing(null)}
          onDelete={
            editing.isNew
              ? null
              : () => {
                  setStore((s) => ({ ...s, products: s.products.filter((x) => x.id !== editing.id) }));
                  setSelected((s) => {
                    const n = new Set(s);
                    n.delete(editing.id);
                    return n;
                  });
                  setEditing(null);
                }
          }
          onSave={(np) => {
            setStore((s) => ({
              ...s,
              products: editing.isNew ? [np, ...s.products] : s.products.map((x) => (x.id === editing.id ? { ...np, id: editing.id } : x)),
            }));
            if (editing.isNew) setSelected((s) => new Set([np.id, ...s]));
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}
