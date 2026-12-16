import { useEffect, useState } from 'react';
import { imgSrc, nextImgSrc } from '../lib/api.js';

/** <img> that goes through a CORS-friendly proxy and falls back gracefully. */
export default function Img({ src, width = 1080, alt = '', className, style, fallback = '🛍️' }) {
  const [current, setCurrent] = useState(() => imgSrc(src, width));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setCurrent(imgSrc(src, width));
    setFailed(false);
  }, [src, width]);
  if (!src || failed) {
    return (
      <div className={`img-fallback ${className || ''}`} style={style} aria-label={alt}>
        <span>{fallback}</span>
      </div>
    );
  }
  return (
    <img
      src={current}
      alt={alt}
      className={className}
      style={style}
      crossOrigin={current.startsWith('data:') ? undefined : 'anonymous'}
      decoding="async"
      draggable={false}
      onError={() => {
        const next = nextImgSrc(current, src);
        if (next) setCurrent(next);
        else setFailed(true);
      }}
    />
  );
}
