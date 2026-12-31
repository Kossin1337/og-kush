/** Set NEXT_PUBLIC_SITE_URL to the real domain before launch; canonical links and the sitemap use it. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
