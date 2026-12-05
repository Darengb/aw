import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Keystatic's admin redirects localhost to 127.0.0.1 in dev (keystatic#1549).
  // KEYSTATIC_DEV_ORIGINS adds a temporary public dev host (GitHub App setup).
  allowedDevOrigins: ['127.0.0.1', ...(process.env.KEYSTATIC_DEV_ORIGINS?.split(',').filter(Boolean) ?? [])],
  // The chat API reads state FAQs and offices from content/ at request time.
  outputFileTracingIncludes: {
    '/api/chat': ['./content/**/*'],
  },
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async redirects() {
    return [
      { source: '/work-with-us', destination: '/employers', permanent: true },
      { source: '/cpnavigation', destination: '/jobseekers', permanent: true },
      { source: '/wi', destination: '/wisconsin', permanent: false },
      { source: '/wi/:path*', destination: '/wisconsin/:path*', permanent: false },
    ]
  },
}

export default nextConfig
