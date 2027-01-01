/** Round things in a box, which they enter through its sides. Plain position-based physics: move, then push apart, a few times a frame. */
export interface Ball {
  x: number
  y: number
  /** Position one step earlier, which is also the speed. */
  px: number
  py: number
  r: number
  turn: number
  /** Still on its way in through a side: 1 from the left, -1 from the right. */
  entering?: 1 | -1
}

const GRAVITY = 1500
const STEP = 1 / 120
const ROUNDS = 5
/** A bloom is soft: it may sink a little into its neighbour. */
const SOFT = 0.94
/** Slowest way in through a side, in pixels a step, whatever is in the way. */
const INWARD = 1.4

export function stepPile(balls: Ball[], width: number, height: number, held: Ball | null) {
  for (const ball of balls) {
    if (ball === held) continue
    const [vx, vy] = [(ball.x - ball.px) * 0.995, (ball.y - ball.py) * 0.995]
    ball.px = ball.x
    ball.py = ball.y
    ball.x += vx
    ball.y += vy + GRAVITY * STEP * STEP
    ball.turn += vx / ball.r
  }
  // Only neighbours in the same or the next column of cells can touch.
  const cell = Math.max(...balls.map(({ r }) => r)) * 2
  for (let round = 0; round < ROUNDS; round++) {
    const cells = new Map<number, Ball[]>()
    const key = (column: number, row: number) => column * 4096 + row
    for (const ball of balls) {
      const at = key(Math.floor(ball.x / cell) + 2, Math.floor(ball.y / cell) + 2000)
      const list = cells.get(at)
      if (list) list.push(ball)
      else cells.set(at, [ball])
    }
    for (const a of balls) {
      const [column, row] = [Math.floor(a.x / cell) + 2, Math.floor(a.y / cell) + 2000]
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          for (const b of cells.get(key(column + i, row + j)) ?? []) {
            if (a === b) continue
            const [dx, dy] = [b.x - a.x, b.y - a.y]
            const apart = (a.r + b.r) * SOFT
            const squared = dx * dx + dy * dy
            if (squared >= apart * apart || squared === 0) continue
            const distance = Math.sqrt(squared)
            const push = ((apart - distance) / distance) * 0.25
            if (a !== held) {
              a.x -= dx * push
              a.y -= dy * push
            }
            if (b !== held) {
              b.x += dx * push
              b.y += dy * push
            }
          }
        }
      }
    }
    for (const ball of balls) {
      if (ball === held) continue
      if (ball.entering) {
        if (round === 0) ball.x = ball.entering === 1 ? Math.max(ball.x, ball.px + INWARD) : Math.min(ball.x, ball.px - INWARD)
        if (ball.x >= ball.r && ball.x <= width - ball.r) ball.entering = undefined
      } else {
        if (ball.x < ball.r) ball.x = ball.r
        if (ball.x > width - ball.r) ball.x = width - ball.r
      }
      // The words stand above the box, so nothing leaves it there.
      if (ball.y < ball.r) ball.y = ball.py = ball.r
      if (ball.y > height - ball.r) {
        ball.y = height - ball.r
        // Rubs on the floor.
        ball.px += (ball.x - ball.px) * 0.12
      }
    }
  }
}

/** Largest distance a ball moved in the last step. */
export const unrest = (balls: Ball[]) => balls.reduce((most, { x, y, px, py }) => Math.max(most, Math.hypot(x - px, y - py)), 0)
