// Tokopedia exposes its storefront through a public GraphQL gateway
// (gql.tokopedia.com) — the same one the website calls from the browser.
import { getJson, ScrapeError } from './http.js';
import { fetchHtml, extractGeneric } from './html.js';

const GQL = 'https://gql.tokopedia.com/graphql/';
const HEADERS = {
  'content-type': 'application/json',
  origin: 'https://www.tokopedia.com',
  referer: 'https://www.tokopedia.com/',
  'x-source': 'tokopedia-lite',
  'x-tkpd-lite-service': 'zeus',
  'x-device': 'desktop-0.0',
};

async function gql(operationName, query, variables) {
  const { res, data } = await getJson(GQL + operationName, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify([{ operationName, variables, query }]),
  });
  const body = Array.isArray(data) ? data[0] : data;
  if (!res.ok || body?.errors?.length) {
    throw new ScrapeError(`Tokopedia menolak permintaan (${body?.errors?.[0]?.message || `HTTP ${res.status}`}).`, {
      hint: 'bookmarklet',
    });
  }
  return body.data;
}

const SHOP_INFO = `query ShopInfoCore($id: Int!, $domain: String) {
  shopInfoByID(input: {shopIDs: [$id], fields: ["active_product", "assets", "core", "create_info", "favorite", "location", "status", "shopstats", "other-goldos"], domain: $domain, source: "shoppage"}) {
    result {
      shopCore { name domain shopID description tagLine }
      shopAssets { avatar cover }
      location
      activeProduct
      favoriteData { totalFavorite }
      shopStats { productSold totalTx }
    }
    error { message }
  }
}`;

const SHOP_RATING = `query ShopRating($shopId: String!) {
  productrevGetShopRating(shopID: $shopId) { ratingScore totalRating }
}`;

const SHOP_PRODUCTS = `query ShopProducts($sid: String!, $page: Int, $perPage: Int, $sort: Int) {
  GetShopProduct(shopID: $sid, filter: {page: $page, perPage: $perPage, sort: $sort}) {
    links { next }
    data {
      product_id name product_url stock
      price { text_idr }
      primary_image { original resize300 }
      stats { reviewCount rating averageRating }
      label_groups { position title type }
      campaign { original_price_fmt discounted_price_fmt discounted_percentage }
    }
  }
}`;

export async function scrapeTokopediaShop(domain, { limit = 60 } = {}) {
  const info = await gql('ShopInfoCore', SHOP_INFO, { id: 0, domain });
  const shop = info?.shopInfoByID?.result?.[0];
  if (!shop?.shopCore?.shopID || String(shop.shopCore.shopID) === '0') {
    throw new ScrapeError(`Toko "${domain}" tidak ditemukan di Tokopedia.`, { status: 404 });
  }
  const sid = String(shop.shopCore.shopID);

  const ratingP = gql('ShopRating', SHOP_RATING, { shopId: sid }).catch(() => null);
  const products = [];
  const perPage = 30;
  for (let page = 1; products.length < limit && page <= Math.ceil(limit / perPage); page++) {
    const d = await gql('ShopProducts', SHOP_PRODUCTS, { sid, page, perPage, sort: 8 /* terlaris */ });
    const rows = d?.GetShopProduct?.data || [];
    products.push(...rows.map(mapProduct));
    if (!d?.GetShopProduct?.links?.next || rows.length < perPage) break;
  }
  const rating = (await ratingP)?.productrevGetShopRating;

  return {
    source: 'tokopedia',
    url: `https://www.tokopedia.com/${shop.shopCore.domain || domain}`,
    name: shop.shopCore.name,
    username: shop.shopCore.domain,
    tagline: shop.shopCore.tagLine,
    description: shop.shopCore.description,
    avatar: shop.shopAssets?.avatar,
    cover: shop.shopAssets?.cover,
    location: shop.location,
    rating: rating?.ratingScore,
    followers: shop.favoriteData?.totalFavorite,
    sold: shop.shopStats?.productSold,
    products: products.slice(0, limit),
  };
}

function mapProduct(p) {
  const label = (pos) => (p.label_groups || []).find((l) => l.position === pos)?.title || '';
  const campaign = p.campaign || {};
  const hasCampaign = Number(campaign.discounted_percentage) > 0;
  return {
    id: p.product_id,
    name: p.name,
    url: p.product_url,
    price: hasCampaign ? campaign.discounted_price_fmt : p.price?.text_idr,
    originalPrice: hasCampaign ? campaign.original_price_fmt : 0,
    discount: hasCampaign ? campaign.discounted_percentage : 0,
    image: p.primary_image?.original || p.primary_image?.resize300,
    rating: p.stats?.averageRating || p.stats?.rating,
    reviews: p.stats?.reviewCount,
    sold: label('integrity'), // "1rb+ terjual"
    stock: p.stock,
  };
}

/** Product page: Tokopedia ships JSON-LD, so the generic extractor is exact. */
export async function scrapeTokopediaProduct(url, shopDomain) {
  const { html, finalUrl } = await fetchHtml(url);
  const g = extractGeneric(html, finalUrl);
  if (!g.products.length) throw new ScrapeError('Data produk tidak ditemukan di halaman.', { hint: 'bookmarklet' });
  let shop = { source: 'tokopedia', name: shopDomain, url: `https://www.tokopedia.com/${shopDomain}`, products: [] };
  try {
    shop = await scrapeTokopediaShop(shopDomain, { limit: 30 });
  } catch {
    /* the product alone is still useful */
  }
  const first = g.products[0];
  return { ...shop, products: [first, ...shop.products.filter((p) => p.name !== first.name)] };
}
