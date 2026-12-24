'use client';

/* Client image component with graceful fallback and optional eager/high-priority
   LCP loading hints for above-the-fold hero images. */

import { useState } from 'react';
import { avifCopy, resolvePhotoUrl } from '@/lib/media';

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallback?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

function defaultDimensions(url: string): { width: number; height: number } {
  if (url.includes('/avatars/')) return { width: 256, height: 256 };
  if (url.includes('/hero/')) return { width: 1200, height: 675 };
  return { width: 900, height: 600 };
}

export function Photo({
  src,
  alt,
  className,
  style,
  fallback = '/images/hero/coastal-volunteers.jpg',
  priority = false,
  width,
  height,
}: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? fallback : resolvePhotoUrl(src);
  const avif = avifCopy(resolved);
  const fallbackSize = defaultDimensions(resolved);

  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      width={width ?? fallbackSize.width}
      height={height ?? fallbackSize.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => {
        if (!failed && resolved !== fallback) setFailed(true);
      }}
      className={className}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style }}
    />
  );

  /* Browsers without AVIF take the JPG in `src`. `contents` keeps the wrapper
     out of layout, so callers can still style and position the img. */
  return avif ? (
    <picture style={{ display: 'contents' }}>
      <source srcSet={avif} type="image/avif" />
      {image}
    </picture>
  ) : (
    image
  );
}
