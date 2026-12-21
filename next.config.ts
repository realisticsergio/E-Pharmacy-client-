import type { NextConfig } from 'next';

import { REMOTE_IMAGE_HOSTS } from './lib/images';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: REMOTE_IMAGE_HOSTS.map((hostname) => ({
      protocol: 'https' as const,
      hostname,
    })),
  },
};

export default nextConfig;
