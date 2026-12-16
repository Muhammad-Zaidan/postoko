// Picks an accent colour from the product photo so every post matches its
// product. Runs on a 48px thumbnail — a couple of milliseconds per image.

const cache = new Map();

export function extractAccent(src) {
  if (!src) return Promise.resolve(null);
  if (cache.has(src)) return cache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        const buckets = new Map();
        for (let i = 0; i < data.length; i += 4) {
          const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
          if (a < 200) continue;
          const [h, s, l] = rgbToHsl(r, g, b);
          if (s < 0.25 || l < 0.15 || l > 0.85) continue; // skip greys, white backgrounds, shadows
          const key = Math.min(23, Math.floor(h * 24)); // floor: no red wrap-around when averaging
          const bk = buckets.get(key) || { score: 0, count: 0, h: 0, s: 0, l: 0 };
          bk.score += 1 + s * 2; // vivid pixels count more
          bk.count += 1;
          bk.h += h;
          bk.s += s;
          bk.l += l;
          buckets.set(key, bk);
        }
        let best = null;
        for (const b of buckets.values()) if (!best || b.score > best.score) best = b;
        if (!best || best.count < 24) return resolve(null);
        const h = best.h / best.count;
        const s = Math.min(0.85, Math.max(0.45, best.s / best.count));
        const l = Math.min(0.5, Math.max(0.32, best.l / best.count));
        resolve(hslToHex(h, s, l));
      } catch {
        resolve(null); // tainted canvas or decode error
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  cache.set(src, p);
  return p;
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

export function hslToHex(h, s, l) {
  const f = (n) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Readable text colour on top of `hex`. */
export function onColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111111' : '#ffffff';
}

/** Linear mix of two hex colours; t=0 → a, t=1 → b. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const out = [16, 8, 0].map((s) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function accentVars(accent) {
  return {
    '--accent': accent,
    '--on-accent': onColor(accent),
    '--tint': mix(accent, '#ffffff', 0.86),
    '--paper': mix(accent, '#ffffff', 0.93),
    '--deep': mix(accent, '#000000', 0.45),
  };
}

export const PRESET_COLORS = ['#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#2563eb', '#0891b2', '#10b981', '#ca8a04', '#78350f', '#111111'];
