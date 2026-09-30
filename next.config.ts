import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/architecture',
        destination: '/architecture.html',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;