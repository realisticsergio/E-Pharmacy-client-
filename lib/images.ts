// Hosts that serve product/banner images from the API. next.config.ts builds
// `images.remotePatterns` from this list, so the two never drift apart.
export const REMOTE_IMAGE_HOSTS = ['i.ibb.co', 'i.imgur.com'] as const;

/** Shown when a product has no photo or its URL is dead. */
export const PRODUCT_PLACEHOLDER = '/images/logo-mask.png';

// next/image throws for remote hosts missing from remotePatterns. Images from
// an unexpected host (data comes from MongoDB) are rendered unoptimized
// instead of crashing the page.
export function canOptimizeImage(src: string) {
  if (src.startsWith('/')) {
    return true;
  }

  try {
    const url = new URL(src);
    return (
      url.protocol === 'https:' &&
      (REMOTE_IMAGE_HOSTS as readonly string[]).includes(url.hostname)
    );
  } catch {
    return false;
  }
}
