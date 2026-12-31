export interface MapPoint {
  id: string
  x: number
  y: number
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Fans out points that would sit on top of each other (ten strains share Amsterdam).
 * Members of a cluster go on a small spiral around the shared place; lone points stay exact.
 */
export function spreadPoints(points: MapPoint[], minDistance = 6, step = 7): MapPoint[] {
  const clusters: MapPoint[][] = []
  for (const point of points) {
    const home = clusters.find(([first]) => first && Math.hypot(first.x - point.x, first.y - point.y) < minDistance)
    if (home) home.push(point)
    else clusters.push([point])
  }
  return clusters.flatMap((cluster) =>
    cluster.map((point, index) => {
      const anchor = cluster[0] ?? point
      const radius = step * Math.sqrt(index)
      return {
        id: point.id,
        x: anchor.x + radius * Math.cos(index * GOLDEN_ANGLE),
        y: anchor.y + radius * Math.sin(index * GOLDEN_ANGLE),
      }
    }),
  )
}
