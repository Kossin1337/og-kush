import { drawnBloom } from '@/components/yours/drawnBloom'
import { profileOf, readJar } from '@/components/yours/jar'

/** The bloom of a jar as a drawing, for browsers that do not run scripts. */
export function GET(request: Request) {
  const shares = profileOf(readJar(Object.fromEntries(new URL(request.url).searchParams)))
  return new Response(shares.length > 0 ? drawnBloom(shares, 700) : '<svg xmlns="http://www.w3.org/2000/svg"/>', {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400', 'X-Robots-Tag': 'noindex' },
  })
}
