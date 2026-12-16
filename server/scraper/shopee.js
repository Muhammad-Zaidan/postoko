// Shopee's public v4 API. Shopee guards it with anti-bot checks that often
// reject datacenter IPs — when that happens we say so clearly and the UI
// points the user to the bookmarklet, which runs inside their own browser.
import { getJson, ScrapeError } from './http.js';

const BASE = 'https://shopee.co.id';
const HEADERS = {
  referer: 'https://shopee.co.id/',
  'x-api-source': 'pc',
  'x-shopee-language': 'id',
  'x-requested-with': 'XMLHttpRequest',
};
export const shopeeImg = (id) => (id ? (/^https?:/.test(id) ? id : `https://down-id.img.susercontent.com/file/${id}`) : '');
// Shopee stores prices multiplied by 100000.
const price = (v) => (v ? Math.round(v / 100000) : 0);

async function api(path) {
  const { res, data } = await getJson(BASE + path, { headers: HEADERS });
  if (!res.ok || (data?.error && data.error !== 0) || data?.is_customized || data?.error_msg) {
    throw new ScrapeError('Shopee memblokir pengambilan data dari server (anti-bot).', {
      status: 503,
      hint: 'bookmarklet',
    });
  }
  return data.data ?? data;
}

export async function scrapeShopeeShop({ username, shopId }, { limit = 60 } = {}) {
  const base = await api(
    `/api/v4/shop/get_shop_base?entry_point=ShopByPDP&need_cancel_rate=true&request_source=shop_home_page&version=2&${
      username ? `username=${encodeURIComponent(username)}` : `shopid=${shopId}`
    }`,
  );
  if (!base?.shopid) throw new ScrapeError('Toko tidak ditemukan di Shopee.', { status: 404 });

  const products = [];
  for (let offset = 0; products.length < limit; offset += 30) {
    const d = await api(
      `/api/v4/shop/rcmd_items?bundle=shop_page_category_tab_main&limit=30&offset=${offset}&shop_id=${base.shopid}&sort_type=2&upstream=`,
    );
    const items = d?.items || d?.data?.items || [];
    products.push(...items.map((it) => mapShopeeItem(it.item_basic || it)));
    if (items.length < 30) break;
  }
  return {
    source: 'shopee',
    url: `${BASE}/${base.account?.username || username || `shop/${base.shopid}`}`,
    name: base.name,
    username: base.account?.username || username,
    description: base.description,
    avatar: shopeeImg(base.account?.portrait),
    cover: shopeeImg(base.cover),
    location: base.shop_location || base.place,
    rating: base.rating_star,
    followers: base.follower_count,
    products: products.slice(0, limit),
  };
}

export async function scrapeShopeeProduct({ shopId, itemId }) {
  const d = await api(`/api/v4/pdp/get_pc?item_id=${itemId}&shop_id=${shopId}`);
  const item = d?.item || d;
  if (!item?.name) throw new ScrapeError('Produk tidak ditemukan di Shopee.', { status: 404 });
  let shop = { source: 'shopee', name: d?.shop_detailed?.name || 'Toko Shopee', url: `${BASE}/shop/${shopId}`, products: [] };
  try {
    shop = await scrapeShopeeShop({ shopId }, { limit: 30 });
  } catch {
    /* keep the product */
  }
  const first = mapShopeeItem(item);
  return { ...shop, products: [first, ...shop.products.filter((p) => String(p.id) !== String(itemId))] };
}

export function mapShopeeItem(it) {
  const slug = (it.name || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  return {
    id: it.itemid,
    name: it.name,
    url: `${BASE}/${slug}-i.${it.shopid}.${it.itemid}`,
    price: price(it.price ?? it.price_min),
    originalPrice: price(it.price_before_discount),
    discount: it.raw_discount || parseInt(it.discount, 10) || 0,
    image: shopeeImg(it.image),
    images: (it.images || []).map(shopeeImg),
    rating: it.item_rating?.rating_star,
    reviews: it.item_rating?.rating_count?.[0] ?? it.cmt_count,
    sold: it.historical_sold ?? it.sold,
    stock: it.stock,
    description: it.description,
    category: it.categories?.at?.(-1)?.display_name,
  };
}
