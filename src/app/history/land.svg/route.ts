import { detailedLandPath, gridPath, MAP_HEIGHT, MAP_WIDTH } from '@/lib/worldMap'

export const dynamic = 'force-static'

/** Both maps on the history page draw this one cached file with `<use href="/history/land.svg#land">`. */
export function GET() {
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}"><path id="land" d="${detailedLandPath()}"/><path id="grid" d="${gridPath()}"/></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' } },
  )
}
