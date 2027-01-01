import { shareFont } from '@/lib/shareImage'

export const dynamic = 'force-static'

/** The display face as it is used in pictures, for posters that are drawn in the browser. */
export async function GET() {
  const { data } = await shareFont()
  return new Response(new Uint8Array(data), {
    headers: { 'Content-Type': 'font/ttf', 'Cache-Control': 'public, max-age=31536000' },
  })
}
