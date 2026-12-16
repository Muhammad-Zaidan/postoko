import { normalizeStore } from './normalize.js';

// A clearly-labelled sample store so people can try every feature before
// pasting their own link. Images are generated SVG illustrations.
function art(emoji, c1, c2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<radialGradient id="s" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="380" r="300" fill="url(#s)"/>
<ellipse cx="400" cy="640" rx="190" ry="26" fill="#000" opacity=".12"/>
<text x="400" y="470" font-size="330" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${emoji}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function demoStore() {
  return normalizeStore({
    source: 'tokopedia',
    url: 'https://www.tokopedia.com/',
    name: 'Kopi Senja Roastery',
    username: 'kopisenja',
    tagline: '',
    description: '',
    location: 'Kota Bandung, Jawa Barat',
    rating: 4.9,
    followers: 12800,
    whatsapp: '',
    products: [
      { id: 'd1', name: 'Kopi Arabika Gayo 200gr Biji / Bubuk Single Origin Medium Roast', price: 78000, originalPrice: 98000, sold: '2,4rb', rating: 4.9, reviews: 812, stock: 46, image: art('☕', '#f6d365', '#fda085') },
      { id: 'd2', name: 'Cold Brew Coffee 250ml Isi 6 Botol Siap Minum', price: 99000, sold: '1,1rb', rating: 4.8, reviews: 390, stock: 14, image: art('🧋', '#a1c4fd', '#c2e9fb') },
      { id: 'd3', name: 'Drip Bag Coffee Isi 10 pcs Arabika Mix Praktis', price: 55000, originalPrice: 65000, sold: 860, rating: 4.9, reviews: 233, image: art('🫖', '#d4fc79', '#96e6a1') },
      { id: 'd4', name: 'Kopi Robusta Temanggung 250gr Dark Roast', price: 52000, sold: 540, rating: 4.8, reviews: 151, image: art('🫘', '#e0c3fc', '#8ec5fc') },
      { id: 'd5', name: 'Tumbler Kopi 500ml Stainless Steel Tahan Panas Dingin Hitam Putih Cream', price: 129000, originalPrice: 175000, sold: 310, rating: 4.7, reviews: 88, image: art('🥤', '#fbc2eb', '#a6c1ee') },
      { id: 'd6', name: 'Brownies Kopi Panggang Premium Isi 12 pcs', price: 65000, sold: 95, rating: 5, reviews: 41, stock: 8, image: art('🍫', '#ffecd2', '#fcb69f') },
    ],
  });
}
