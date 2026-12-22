'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

import { canOptimizeImage, PRODUCT_PLACEHOLDER } from '@/lib/images';

type ProductImageProps = Omit<ImageProps, 'src' | 'unoptimized' | 'onError'> & {
  src: string;
};

/** Product photo that falls back to a placeholder when the URL is dead. */
export function ProductImage({
  src,
  alt,
  className = '',
  ...props
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const source = failedSrc === src ? PRODUCT_PLACEHOLDER : src;
  const isPlaceholder = source === PRODUCT_PLACEHOLDER;

  return (
    <Image
      {...props}
      alt={alt}
      className={`${className} ${isPlaceholder ? 'is-placeholder' : ''}`.trim()}
      onError={() => setFailedSrc(src)}
      src={source}
      unoptimized={!canOptimizeImage(source)}
    />
  );
}
