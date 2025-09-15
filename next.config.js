import withNextIntl from 'next-intl/plugin';

const createNextIntlPlugin = withNextIntl(
  // This is the default location for the i18n config
  './i18n.ts'
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_BASE: process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:7070',
  },
  // Image optimization settings
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.coingecko.com',
        port: '',
        pathname: '/coins/images/**',
      },
      {
        protocol: 'https',
        hostname: 'cryptologos.cc',
        port: '',
        pathname: '/logos/**',
      },
    ],
  },
  // Performance optimizations
  experimental: {
    optimizePackageImports: ['recharts', 'lucide-react', '@tanstack/react-query'],
  },
  // Reduce compilation time
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  },
  // Optimize static generation
  trailingSlash: false,
  poweredByHeader: false,
}

export default createNextIntlPlugin(nextConfig);