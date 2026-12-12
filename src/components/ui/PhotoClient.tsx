'use client';

/* Client image component with graceful fallback on load errors. */

import { useState } from 'react';
import { resolvePhotoUrl } from '@/lib/media';

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallback?: string;
}

export function Photo({
  src,
  alt,
  className,
  style,
  fallback = '/images/hero/coastal-volunteers.jpg',
}: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? fallback : resolvePhotoUrl(src);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (!failed && resolved !== fallback) setFailed(true);
      }}
      className={className}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style }}
    />
  );
}
