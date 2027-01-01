import type { NextConfig } from 'next'

if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL && !process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  console.warn('NEXT_PUBLIC_SITE_URL is not set: page links, the sitemap and share images will point to localhost.')
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Files in `public` are asked for again on every visit unless told otherwise. Their names stay the same when they change, so a day.
  headers: async () =>
    ['/bud.webp', '/blooms/:path*', '/galaxy/:path*'].map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }],
    })),
}

export default nextConfig
