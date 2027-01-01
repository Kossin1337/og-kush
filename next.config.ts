import type { NextConfig } from 'next'

if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL && !process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  console.warn('NEXT_PUBLIC_SITE_URL is not set: page links, the sitemap and share images will point to localhost.')
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
}

export default nextConfig
