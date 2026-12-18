'use client';

/* Client image component with graceful fallback and optional eager/high-priority
   LCP loading hints for above-the-fold hero images. */

import { useState } from 'react';
import { resolvePhotoUrl } from '@/lib/media';

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallback?: string;
  priority?: boolean;
}

export function Photo({
  src,
  alt,
  className,
  style,
  fallback = '/images/hero/coastal-volunteers.jpg',
  priority = false,
}: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? fallback : resolvePhotoUrl(src);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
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
}
