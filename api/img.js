// Image proxy so product photos can be drawn into PNG exports without tainting
// the canvas — marketplace CDNs do not send CORS headers.
const ALLOWED = /(^|\.)(tokopedia\.net|tokopedia\.com|susercontent\.com|shopee\.co\.id)$/i;

export default async function handler(req, res) {
  const target = new URL(req.url, 'http://x').searchParams.get('url');
  let u;
  try {
    u = new URL(target);
  } catch {
    res.statusCode = 400;
    return res.end('bad url');
  }
  if (u.protocol !== 'https:' || !ALLOWED.test(u.hostname)) {
    res.statusCode = 403;
    return res.end('host not allowed');
  }
  try {
    const upstream = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0', referer: `https://${u.hostname}/` } });
    const type = upstream.headers.get('content-type') || '';
    if (!upstream.ok || !type.startsWith('image/')) {
      res.statusCode = 502;
      return res.end('upstream error');
    }
    res.setHeader('content-type', type);
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('cache-control', 'public, max-age=86400, s-maxage=604800, immutable');
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch {
    res.statusCode = 502;
    res.end('fetch failed');
  }
}
