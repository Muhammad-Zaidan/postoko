import { normalizeStore } from './normalize.js';

// A clearly-labelled sample store so people can try every feature before
// pasting their own link. Images are generated SVG illustrations.
const BG = (c1, c2, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<radialGradient id="s" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>
<rect width="1080" height="1080" fill="url(#g)"/><circle cx="540" cy="500" r="420" fill="url(#s)"/>
<ellipse cx="540" cy="905" rx="260" ry="34" fill="#000" opacity=".16"/>${body}</svg>`;

const T = (x, y, size, text, fill, weight = 800, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle" font-family="Helvetica Neue,Arial,sans-serif" ${extra}>${text}</text>`;

// Vector packaging mockups: crisp at any export size.
const SHAPES = {
  pouch: (pack, ink, l1, l2) => `<path d="M330 250 L750 250 L770 880 Q770 900 750 900 L330 900 Q310 900 310 880 Z" fill="${pack}"/>
<path d="M330 250 L750 250 L750 300 L330 300 Z" fill="#000" opacity=".12"/>
<path d="M330 250 l21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24 21 -24 21 24Z" fill="${pack}"/>
<rect x="380" y="430" width="320" height="330" rx="22" fill="#fffaf2"/>
${T(540, 500, 34, 'KOPI SENJA', ink, 800, 'letter-spacing="6"')}<rect x="470" y="522" width="140" height="4" fill="${ink}" opacity=".4"/>
${T(540, 610, 62, l1, ink, 900)}${T(540, 675, 34, l2, ink, 600)}<circle cx="540" cy="725" r="10" fill="${pack}"/>
<path d="M310 250 L770 250 L770 900 L310 900Z" fill="url(#sh)"/>`,
  bottle: (pack, ink, l1, l2) => `<rect x="455" y="190" width="170" height="90" rx="16" fill="#1f2937"/><path d="M470 280 L610 280 L650 380 L650 880 Q650 905 625 905 L455 905 Q430 905 430 880 L430 380 Z" fill="${pack}"/>
<rect x="430" y="500" width="220" height="250" fill="#fffaf2"/>${T(540, 560, 26, 'KOPI SENJA', ink, 800, 'letter-spacing="3"')}${T(540, 640, 54, l1, ink, 900)}${T(540, 700, 28, l2, ink, 600)}
<path d="M430 280 L650 280 L650 905 L430 905Z" fill="url(#sh)"/>`,
  box: (pack, ink, l1, l2) => `<path d="M300 400 L540 300 L780 400 L540 500Z" fill="${pack}" opacity=".85"/><path d="M300 400 L540 500 L540 900 L300 800Z" fill="${pack}"/><path d="M780 400 L540 500 L540 900 L780 800Z" fill="#000" opacity=".22"/><path d="M780 400 L540 500 L540 900 L780 800Z" fill="${pack}" opacity=".7"/>
<g transform="matrix(1 .42 0 1 0 0)"><rect x="330" y="340" width="180" height="230" rx="12" fill="#fffaf2"/>${T(420, 400, 22, 'KOPI SENJA', ink, 800, 'letter-spacing="3"')}${T(420, 480, 48, l1, ink, 900)}${T(420, 530, 24, l2, ink, 600)}</g>`,
  tumbler: (pack, ink, l1, l2) => `<rect x="400" y="215" width="280" height="70" rx="20" fill="#1f2937"/><path d="M410 285 L670 285 L630 885 Q628 905 605 905 L475 905 Q452 905 450 885 Z" fill="${pack}"/>
<rect x="440" y="560" width="200" height="6" fill="#fff" opacity=".5"/>${T(540, 470, 30, 'KOPI SENJA', ink, 800, 'letter-spacing="4"')}${T(540, 660, 44, l1, ink, 900)}${T(540, 710, 26, l2, ink, 600)}
<path d="M410 285 L670 285 L630 905 L450 905Z" fill="url(#sh)"/>`,
};

function art(shape, c1, c2, pack, ink, l1, l2) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(BG(c1, c2, SHAPES[shape](pack, ink, l1, l2)))}`;
}

export function demoStore() {
  return normalizeStore({
    source: 'tokopedia',
    url: '',
    name: 'Kopi Senja Roastery',
    username: 'kopisenja',
    tagline: '',
    description: '',
    location: 'Kota Bandung, Jawa Barat',
    rating: 4.9,
    followers: 12800,
    whatsapp: '',
    products: [
      { id: 'd1', name: 'Kopi Arabika Gayo 200gr Biji / Bubuk Single Origin Medium Roast', price: 78000, originalPrice: 98000, sold: '2,4rb', rating: 4.9, reviews: 812, stock: 46, image: art('pouch', '#fde7c8', '#f8b878', '#7c3f1d', '#7c3f1d', 'GAYO', 'Arabika · 200gr') },
      { id: 'd2', name: 'Cold Brew Coffee 250ml Isi 6 Botol Siap Minum', price: 99000, sold: '1,1rb', rating: 4.8, reviews: 390, stock: 14, image: art('bottle', '#d7e9ff', '#9cc3f5', '#3b2416', '#3b2416', 'COLD', 'Brew · 250ml') },
      { id: 'd3', name: 'Drip Bag Coffee Isi 10 pcs Arabika Mix Praktis', price: 55000, originalPrice: 65000, sold: 860, rating: 4.9, reviews: 233, image: art('box', '#e3f6d4', '#a9dc8c', '#2f6b3a', '#2f6b3a', 'DRIP', 'Isi 10 pcs') },
      { id: 'd4', name: 'Kopi Robusta Temanggung 250gr Dark Roast', price: 52000, sold: 540, rating: 4.8, reviews: 151, image: art('pouch', '#efe2ff', '#c3a6f2', '#2b2240', '#2b2240', 'ROBUSTA', 'Temanggung') },
      { id: 'd5', name: 'Tumbler Kopi 500ml Stainless Steel Tahan Panas Dingin Hitam Putih Cream', price: 129000, originalPrice: 175000, sold: 310, rating: 4.7, reviews: 88, image: art('tumbler', '#ffe1ea', '#f3a9c0', '#f4efe8', '#7a2e45', 'TUMBLER', '500ml') },
      { id: 'd6', name: 'Brownies Kopi Panggang Premium Isi 12 pcs', price: 65000, sold: 95, rating: 5, reviews: 41, stock: 8, image: art('box', '#ffe9dc', '#f5b493', '#5b2a1a', '#5b2a1a', 'BROWNIES', 'Isi 12 pcs') },
    ],
  });
}
