import { toBlob } from 'html-to-image';

export function download(blobOrText, filename, type = 'text/plain') {
  const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function waitForImages(node) {
  const imgs = [...node.querySelectorAll('img')];
  await Promise.all(
    imgs.map((img) =>
      img.complete && img.naturalWidth
        ? img.decode?.().catch(() => {})
        : new Promise((r) => {
            img.addEventListener('load', r, { once: true });
            img.addEventListener('error', r, { once: true });
            setTimeout(r, 8000);
          }),
    ),
  );
}

/** Render a full-size post node (already laid out at its real pixel size) to PNG. */
export async function nodeToPng(node, width, height) {
  await document.fonts?.ready;
  await waitForImages(node);
  // includeQueryParams: proxied photos differ only in ?url=, and the cache would otherwise reuse the first one for all.
  const opts = { width, height, pixelRatio: 1, cacheBust: false, includeQueryParams: true, style: { transform: 'none', margin: '0' } };
  // First pass warms html-to-image's font/image cache; the second is reliable on Safari.
  await toBlob(node, opts).catch(() => null);
  const blob = await toBlob(node, opts);
  if (!blob) throw new Error('Gagal membuat gambar.');
  return blob;
}

export async function zipFiles(files) {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const f of files) zip.file(f.name, f.data);
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

export const slug = (s) =>
  String(s || 'postoko')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50) || 'postoko';

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
