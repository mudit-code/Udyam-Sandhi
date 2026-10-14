/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@base-ui/react',
    ],
    turbopackFileSystemCacheForDev: true,
  },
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
