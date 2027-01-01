import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ball, bumps, Kit, leaf, leafPaint, mix, type Paint, press, rod, smooth, spread, spun, tint, type Triple } from './kit'

/**
 * What a strain smells like, as things one can hold. They are drawn from simple bodies, so they look like the petals of a
 * bloom. A word without a thing of its own, such as pungent, gets a form that feels like it: see the last ones.
 */

const green = leafPaint('#2f7d32', '#8fd05a')
const cube = (size = 1, round = 0.14) => new RoundedBoxGeometry(size, size, size, 3, round)

/** A round fruit with a hollow where the stalk sits. */
const fruit = (dent = 0.22, around = 30) =>
  press(ball(around, 22), (p) => {
    p.y -= dent * smooth(0.45, 0, Math.hypot(p.x, p.z)) * (p.y > 0 ? 1 : 0.4) * Math.sign(p.y)
  })

/** Half a citrus fruit, its cut face up. */
function half(rind: string, pith: string, flesh: string, deep: string): Kit {
  const kit = new Kit()
  kit.add(press(ball(40, 28), (p) => { if (p.y > 0) p.y = 0; else p.multiplyScalar(1 + 0.008 * bumps(p, 34)) }), rind)
  const face = press(disc(0.99, 26, 120), (p) => {
    const r = Math.hypot(p.x, p.z)
    p.y = 0.012 + 0.05 * segment(r, Math.atan2(p.z, p.x))
  })
  return kit.add(face, (p) => {
    const r = Math.hypot(p.x, p.z)
    const inside = segment(r, Math.atan2(p.z, p.x))
    if (r > 0.94) return tint(rind)
    return mix(pith, flesh, inside).lerp(tint(deep), 0.3 * inside * smooth(0.2, 0.9, r))
  })
}
/** 1 in the flesh of a segment, 0 in the white between. */
const segment = (r: number, a: number) => {
  const wedge = Math.abs((((a / (Math.PI * 2)) * 9 + 9) % 1) - 0.5) * 2
  return smooth(0.88, 0.82, r) * smooth(0.1, 0.18, r) * smooth(0.035, 0.1, (1 - wedge) * r)
}
/** A flat round sheet with rings, so that its points can be painted and pressed. */
function disc(radius: number, rings: number, around: number): BufferGeometry {
  const sheet = new CylinderGeometry(0, radius, 0, around, rings, true)
  return press(sheet, (p) => { p.y = 0 })
}

/** Two leaves where a stalk begins. */
const topped = (kit: Kit, y: number, size = 0.7): Kit =>
  kit.add(rod([[0, y - 0.15, 0], [0.03, y + 0.1, 0], [0.1, y + 0.24, 0]], 0.045), '#6b4a25')
    .add(leaf(0.26), green, { at: [0.02, y + 0.04, 0], turn: [0.3, 0.6, -1.15], scale: size })

const drop = (light: string, dark: string): Kit =>
  new Kit().add(spun([[0, -1], [0.5, -0.87], [0.72, -0.4], [0.55, 0.15], [0.22, 0.7], [0.03, 1.1], [0, 1.15]], 36), (p) => mix(dark, light, smooth(-0.9, 0.9, p.y + p.x * 0.5)))

/** Blocks of something, stacked. */
const blocks = (paint: Paint, places: [Triple, number][], round = 0.14, size: Triple = [1, 1, 1]): Kit =>
  places.reduce((kit, [at, yaw]) => kit.add(cube(1, round), paint, { at, turn: [0, yaw, 0], scale: size }), new Kit())

const skunk = (): Kit => {
  const kit = new Kit()
  const fur = '#17191c'
  const white = '#fbfbf4'
  kit.add(press(ball(), (p) => { p.set(p.x * 0.44, p.y * 0.5, p.z * 0.62) }), (p) => (Math.abs(p.x) < 0.17 && p.y > 0.16 ? tint(white) : tint(fur)), { at: [0, 0, 0] })
  kit.add(press(ball(), (p) => { p.multiplyScalar(0.37) }), (p) => (Math.abs(p.x) < 0.07 && p.y > 0.02 ? tint(white) : tint(fur)), { at: [0, 0.32, 0.56] })
  kit.add(ball(16, 12), fur, { at: [0, 0.22, 0.87], scale: [0.15, 0.13, 0.16] }).add(ball(12, 8), '#ef8d9b', { at: [0, 0.26, 1.02], scale: 0.055 })
  for (const side of [-1, 1]) {
    kit.add(ball(14, 10), fur, { at: [side * 0.24, 0.62, 0.5], scale: [0.11, 0.12, 0.06] })
    kit.add(ball(12, 8), white, { at: [side * 0.16, 0.38, 0.87], scale: 0.062 }).add(ball(10, 8), '#000', { at: [side * 0.165, 0.38, 0.92], scale: 0.035 })
    for (const z of [0.35, -0.35]) kit.add(ball(14, 10), fur, { at: [side * 0.25, -0.46, z], scale: [0.14, 0.18, 0.17] })
  }
  const tail: Triple[] = [[0, 0.05, -0.5], [0, 0.35, -0.98], [0, 0.98, -1.05], [0, 1.42, -0.7], [0, 1.4, -0.34]]
  const brush = press(rod(tail, (t) => 0.1 + 0.34 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.07)) ** 0.9, 40, 20), (p) => { p.x += 0.02 * bumps(p, 17); p.y += 0.02 * bumps(p, 21) })
  return kit.add(brush, (p) => (Math.abs(p.x) < 0.17 ? tint(white) : tint(fur))).add(ball(16, 12), white, { at: [0, 1.39, -0.33], scale: 0.16 })
}

const BUILD = {
  cherry: () => {
    const kit = new Kit()
    const top: Triple = [0.1, 1.5, 0]
    for (const [x, y, z] of [[-0.62, -0.1, 0.1], [0.6, -0.35, -0.05]] as Triple[])
      kit.add(fruit(0.3), (p) => mix('#8d0a22', '#e0203c', smooth(-0.9, 0.9, p.y)), { at: [x, y, z], scale: 0.6 }).add(rod([[x, y + 0.45, z], [x * 0.6, y + 1.05, 0], top], 0.04), '#6f9a35')
    return kit.add(leaf(0.3), green, { at: top, turn: [0.2, 0, -1.9], scale: 1 })
  },
  strawberry: () => {
    const kit = new Kit()
    const body = press(ball(36, 26), (p) => { const t = (1 - p.y) / 2; const w = 1 - 0.52 * t ** 1.6; p.set(p.x * w * 0.82, p.y, p.z * w * 0.82) })
    kit.add(body, (p) => mix('#d3122b', '#f2483c', smooth(-0.2, 1, p.y)))
    spread(56, ([x, y, z]) => {
      if (y > 0.82) return
      const w = (1 - 0.52 * ((1 - y) / 2) ** 1.6) * 0.82
      kit.add(ball(8, 6), '#ffd667', { at: [x * w * 1.005, y, z * w * 1.005], along: [x, 0.5, z], scale: [0.032, 0.06, 0.032] })
    })
    for (let i = 0; i < 7; i++) kit.add(leaf(0.3, { curl: 0.35 }), green, { at: [0, 0.95, 0], turn: [1.25, (i * Math.PI * 2) / 7, 0, ] as Triple, scale: 0.62 })
    return kit.add(rod([[0, 0.9, 0], [0.04, 1.2, 0], [0.16, 1.36, 0]], 0.05), '#6f9a35')
  },
  berry: () => {
    const kit = new Kit()
    spread(52, ([x, y, z], i) => kit.add(ball(14, 10), (p) => mix(i % 3 ? '#2a1a5e' : '#421d6d', '#7b55c8', smooth(-0.3, 1, p.y) * 0.8), { at: [x * 0.68, y * 0.86, z * 0.68], scale: 0.225 }))
    for (let i = 0; i < 5; i++) kit.add(leaf(0.24, { curl: 0.3 }), green, { at: [0, 0.94, 0], turn: [1.3, (i * Math.PI * 2) / 5, 0], scale: 0.55 })
    return kit.add(rod([[0, 0.9, 0], [0.05, 1.3, 0]], 0.045), '#6f9a35')
  },
  grape: () => {
    const kit = new Kit()
    const rows = [[7, 0.62, 0.55], [8, 0.66, 0.18], [6, 0.5, -0.2], [4, 0.32, -0.56], [1, 0, -0.88]] as const
    rows.forEach(([count, r, y], row) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + row * 0.5
        kit.add(ball(18, 13), (p) => mix('#4b1470', '#9a4fc9', smooth(-0.4, 1, p.y)), { at: [Math.cos(a) * r, y + (i % 2) * 0.07, Math.sin(a) * r], scale: 0.3 })
      }
    })
    kit.add(ball(18, 13), '#6b2a94', { at: [0, 0.7, 0], scale: 0.34 })
    return kit.add(rod([[0, 0.8, 0], [0.03, 1.2, 0], [0.2, 1.4, 0]], 0.055), '#7a5a2c').add(leaf(0.52, { teeth: 0.12 }), green, { at: [0, 1.05, 0.05], turn: [0.7, 0.3, -1.1], scale: 0.95 })
  },
  lemon: () =>
    topped(new Kit().add(
      press(ball(36, 30), (p) => {
        const r = Math.hypot(p.x, p.z)
        p.set(p.x * 0.78, p.y * (1 + 0.28 * smooth(0.4, 0, r)), p.z * 0.78)
        p.multiplyScalar(1 + 0.008 * bumps(p, 30))
      }), (p) => mix('#ffd21f', '#ffe95e', smooth(-0.8, 0.8, p.y))), 1.22),
  citrus: () => half('#8fbf1f', '#f3f8d2', '#c9e04a', '#a5c926'),
  orange: () => half('#f58a07', '#fff0cf', '#ffa62b', '#f57c00'),
  tangerine: () => topped(new Kit().add(press(fruit(0.3, 36), (p) => { p.y *= 0.82; p.multiplyScalar(1 + 0.008 * bumps(p, 30)) }), (p) => mix('#ee5d00', '#ff8a1e', smooth(-0.7, 0.8, p.y))), 0.66, 0.85),
  mandarin: () => {
    const kit = new Kit().add(
      press(ball(90, 24), (p) => {
        const r = Math.hypot(p.x, p.z)
        const groove = Math.abs(Math.cos(Math.atan2(p.z, p.x) * 4.5)) ** 0.35
        const k = 1 - 0.2 * (1 - groove) * smooth(0, 0.5, r)
        p.set(p.x * k, p.y * 0.78 - Math.sign(p.y) * 0.16 * smooth(0.4, 0, r), p.z * k)
      }),
      (p) => mix('#ffe2b0', '#ff9d2e', smooth(0.05, 0.3, Math.abs(Math.cos(Math.atan2(p.z, p.x) * 4.5)) * Math.hypot(p.x, p.z))),
    )
    // Two pieces of the peel lie below it.
    for (const a of [0.4, 2.6, 4.6]) kit.add(press(ball(20, 14), (p) => { p.set(p.x * 0.42, Math.max(-0.05, p.y * 0.12 + 0.35 * (p.x * p.x * 0.3 + p.z * p.z)), p.z * 0.62) }), '#f27405', { at: [Math.cos(a) * 0.72, -0.86, Math.sin(a) * 0.72], turn: [0, -a + Math.PI / 2, 0] })
    return kit
  },
  mango: () => new Kit().add(press(ball(34, 26), (p) => { p.set(p.x * 0.72 + 0.16 * p.y * p.y, p.y, p.z * 0.62) }), (p) => mix('#ffb21f', '#e8402a', smooth(-0.1, 0.9, p.x + p.y * 0.5)).lerp(tint('#86b52b'), smooth(0.2, 0.9, -p.x + p.y * 0.4) * 0.8)).add(rod([[0.14, 0.92, 0], [0.1, 1.15, 0]], 0.05), '#6b4a25'),
  pineapple: () => {
    const kit = new Kit().add(ball(20, 16), '#b96f0e', { scale: [0.6, 0.8, 0.6] })
    spread(96, ([x, y, z]) => {
      if (Math.abs(y) > 0.95) return
      kit.add(new ConeGeometry(0.125, 0.15, 4), (p) => mix('#dd8f12', '#ffd75a', smooth(-0.07, 0.05, p.y)), { at: [x * 0.62, y * 0.83, z * 0.62], along: [x, y * 0.6, z] })
    })
    for (let i = 0; i < 15; i++) {
      const layer = Math.floor(i / 5)
      kit.add(leaf(0.13, { curl: 0.5 - layer * 0.15 }), leafPaint('#2c7a3c', '#7fc45c'), { at: [0, 0.72 + layer * 0.06, 0], turn: [0.75 - layer * 0.28, i * 2.4, 0], scale: 0.75 + layer * 0.12 })
    }
    return kit
  },
  tropical: () => {
    const kit = new Kit().add(press(ball(34, 26), (p) => { if (p.y > 0) p.y = 0; p.multiplyScalar(1 + 0.02 * bumps(p, 19)) }), (p) => mix('#4b2c15', '#8a5a30', 0.5 + bumps(p, 24) * 0.4))
    kit.add(disc(1, 20, 60), (p) => mix('#fffdf4', '#5d3a1d', smooth(0.9, 0.95, Math.hypot(p.x, p.z))), { at: [0, 0.02, 0] })
    const hollow = press(disc(0.72, 16, 50), (p) => { p.y = 0.03 - 0.02 * smooth(0, 1, p.x) })
    return kit.add(hollow, (p) => mix('#d9e6da', '#f7faf2', smooth(0.3, 0.72, Math.hypot(p.x, p.z + p.x * 0.3)))).add(new TorusGeometry(0.73, 0.035, 8, 50), '#fffef8', { at: [0, 0.035, 0], turn: [Math.PI / 2, 0, 0] })
  },
  fruity: () =>
    topped(new Kit().add(spun([[0, -0.92], [0.4, -0.94], [0.78, -0.5], [0.66, 0], [0.38, 0.42], [0.3, 0.75], [0.12, 0.95], [0, 0.93]], 34), (p) => mix('#a9c52f', '#e9d24a', smooth(-0.6, 0.9, p.y)).lerp(tint('#e07a3a'), 0.55 * smooth(0.2, 0.8, p.x))), 1),
  sour: () => topped(new Kit().add(press(fruit(0.34, 36), (p) => { const k = 1 - 0.14 * smooth(0.3, -1, p.y); p.set(p.x * k, p.y * 0.9, p.z * k) }), (p) => mix('#6fae1c', '#b6e24a', smooth(-0.8, 0.8, p.y + p.x * 0.4))), 0.72, 0.8),

  earthy: () => {
    const soil = press(ball(40, 30), (p) => { const k = 1 + 0.1 * bumps(p, 5) + 0.05 * bumps(p, 13); p.set(p.x * k, Math.max(-0.5, p.y * 0.62 * k), p.z * k) })
    const kit = new Kit().add(soil, (p) => mix('#3b2413', '#7a4f2c', 0.45 + bumps(p, 11) * 0.5))
    spread(16, ([x, y, z], i) => y > -0.5 && kit.add(ball(8, 6), i % 3 ? '#5b3a20' : '#9a7048', { at: [x * 1.02, Math.max(-0.45, y * 0.62), z * 1.02], scale: 0.08 + (i % 4) * 0.022 }))
    return kit.add(rod([[0, 0.5, 0], [0.03, 0.85, 0], [0, 1.12, 0]], 0.05), '#9ad05a')
      .add(leaf(0.3, { curl: 0.2 }), leafPaint('#4da52f', '#b8e86a'), { at: [0, 1.08, 0], turn: [0.1, 0, -1.05], scale: 0.72 })
      .add(leaf(0.3, { curl: 0.2 }), leafPaint('#4da52f', '#b8e86a'), { at: [0, 1.08, 0], turn: [0.1, 0, 1.15], scale: 0.62 })
  },
  woody: () => {
    const bark = press(new CylinderGeometry(0.62, 0.64, 1.9, 44, 20, true), (p) => { const k = 1 + 0.05 * Math.sin(Math.atan2(p.z, p.x) * 15 + Math.sin(p.y * 4)) + 0.02 * bumps(p, 12); p.x *= k; p.z *= k })
    const end: Paint = (p) => mix('#e9bd80', '#b57a3f', (0.5 + 0.5 * Math.sin(Math.hypot(p.x * 1.05, p.z) * 46)) * 0.75)
    return new Kit()
      .add(bark, (p) => mix('#4a2f1b', '#8a6039', 0.5 + 0.5 * Math.sin(Math.atan2(p.z, p.x) * 15 + Math.sin(p.y * 4))), { turn: [0, 0, 0] })
      .add(disc(0.62, 34, 44), end, { at: [0, 0.95, 0] }).add(press(disc(0.62, 20, 44), (p) => { p.z *= -1 }), end, { at: [0, -0.95, 0] })
      .add(new CylinderGeometry(0.16, 0.2, 0.5, 18), '#6b4729', { at: [0.72, 0.25, 0.1], turn: [0, 0, -1.05] }).add(disc(0.16, 10, 18), end, { at: [0.94, 0.38, 0.1], turn: [0, 0, -1.05] })
  },
  sandalwood: () => {
    const kit = new Kit()
    const grain: Paint = (p) => mix('#a4542c', '#dc9560', 0.5 + 0.5 * Math.sin(p.x * 30 + Math.sin(p.y * 5) * 1.5))
    for (const [at, turn] of [[[-0.36, -0.28, 0], [0, 0.1, 1.5]], [[0.1, -0.28, 0.42], [0, -0.1, 1.62]], [[0, -0.02, 0.2], [0, 0.9, 1.5]], [[0.05, 0.24, 0.16], [0.1, -0.45, 1.42]]] as [Triple, Triple][])
      kit.add(press(new BoxGeometry(0.28, 1.8, 0.36, 8, 10, 4), (p) => { p.x += 0.03 * bumps(p, 5) }), grain, { at, turn })
    return kit
  },
  pine: () => {
    const kit = new Kit().add(ball(14, 10), '#4a2c16', { scale: [0.42, 0.85, 0.42] })
    const count = 88
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      const a = i * 2.399963
      const r = 0.6 * Math.sin(Math.PI * (0.16 + t * 0.8)) ** 0.75
      kit.add(ball(9, 6), (p) => mix('#5d3719', '#c08a4d', smooth(-0.2, 1, p.y)), { at: [Math.cos(a) * r * 0.8, -0.85 + t * 1.75, Math.sin(a) * r * 0.8], along: [Math.cos(a), 0.15 + t * 1.5, Math.sin(a)], scale: [0.15, 0.24 - t * 0.07, 0.06] })
    }
    for (let i = 0; i < 26; i++) kit.add(new ConeGeometry(0.022, 0.95, 5), '#2f8f4a', { at: [Math.cos(i * 2.4) * 0.3, 1.02, Math.sin(i * 2.4) * 0.3], along: [Math.cos(i * 2.4), 0.25 + (i % 5) * 0.16, Math.sin(i * 2.4)] })
    return kit
  },
  herbal: () => {
    const kit = new Kit().add(rod([[0, -1, 0], [0.08, -0.3, 0], [0, 0.4, 0], [0.05, 0.9, 0]], (t) => 0.05 - t * 0.025), '#7a9a5a')
    for (let i = 0; i < 9; i++) {
      const y = -0.75 + i * 0.2
      kit.add(leaf(0.22, { curl: 0.3, tip: 1.1 }), leafPaint('#4f8a5b', '#b7d9a4'), { at: [0.05, y, 0], turn: [0.85, (i % 2) * Math.PI + i * 0.55, 0], scale: 0.85 - i * 0.055 })
    }
    return kit
  },
  mint: () => {
    const kit = new Kit().add(rod([[0, -0.7, 0], [0, 0.15, 0]], 0.05), '#5ba56b')
    const paint = leafPaint('#12945b', '#7fe3a8')
    for (let i = 0; i < 4; i++) kit.add(leaf(0.42, { curl: -0.12, teeth: 0.05, tip: 1.25 }), paint, { at: [0, -0.02, 0], turn: [0.95, (i * Math.PI) / 2, 0], scale: 1 })
    for (let i = 0; i < 4; i++) kit.add(leaf(0.4, { curl: -0.1, teeth: 0.05, tip: 1.2 }), paint, { at: [0, 0.12, 0], turn: [0.5, (i * Math.PI) / 2 + 0.78, 0], scale: 0.66 })
    return kit
  },
  floral: () => {
    const kit = new Kit()
    for (let i = 0; i < 8; i++) kit.add(leaf(0.4, { curl: -0.18, tip: 1.9 }), (p) => mix('#c81e78', '#ff9fd0', smooth(0.05, 0.9, p.y)), { at: [0, 0, 0], turn: [1.32, (i * Math.PI) / 4, 0], scale: 1 })
    for (let i = 0; i < 8; i++) kit.add(leaf(0.38, { curl: -0.18, tip: 1.9 }), (p) => mix('#d93a8c', '#ffc3e2', smooth(0.05, 0.9, p.y)), { at: [0, 0.07, 0], turn: [0.98, (i * Math.PI) / 4 + 0.39, 0], scale: 0.72 })
    kit.add(ball(20, 14), '#ffb400', { at: [0, 0.14, 0], scale: [0.24, 0.17, 0.24] })
    spread(40, ([x, y, z]) => y > 0 && kit.add(ball(7, 5), '#ffe27a', { at: [x * 0.23, 0.14 + y * 0.17, z * 0.23], scale: 0.035 }))
    return kit
  },
  spicy: () => new Kit()
    .add(rod([[-0.15, 0.75, 0], [-0.3, 0.2, 0], [-0.1, -0.45, 0], [0.45, -0.95, 0]], (t) => 0.27 * Math.min(1, 0.6 + t * 3) * (1 - t ** 2.2) + 0.012, 46, 18), (p) => mix('#a80f12', '#ef2f1f', smooth(-0.9, 0.7, p.y + p.x * 0.3)))
    .add(ball(18, 12), '#3f9140', { at: [-0.14, 0.78, 0], scale: [0.25, 0.13, 0.25] }).add(rod([[-0.14, 0.8, 0], [-0.06, 1.08, 0], [0.14, 1.25, 0]], 0.06), '#4fa64a'),
  peppery: () => {
    const kit = new Kit()
    const corn = () => press(ball(34, 26), (p) => { p.multiplyScalar(1 - 0.11 * Math.abs(bumps(p, 6)) ** 0.5 + 0.05) })
    const paint: Paint = (p) => mix('#191412', '#6b5141', smooth(0.9, 1.06, p.length()))
    return kit.add(corn(), paint, { at: [-0.5, -0.3, 0.1], scale: 0.56 }).add(corn(), paint, { at: [0.56, -0.34, -0.1], turn: [1, 2, 0], scale: 0.52 }).add(corn(), paint, { at: [0.05, 0.48, 0], turn: [2, 1, 1], scale: 0.54 })
  },
  coffee: () => {
    const bean = () => press(ball(32, 26), (p) => {
      const line = p.x + 0.1 * Math.sin(p.y * 2.6)
      const flat = p.z > 0 ? 0.3 : 0.62
      p.set(p.x * 0.72, p.y, p.z * flat - (p.z > 0 ? 0.24 * smooth(0.2, 0, Math.abs(line)) : 0))
    })
    const paint: Paint = (p) => mix('#1f0f08', '#6d3f22', p.z > -0.05 ? smooth(0, 0.2, Math.abs(p.x / 0.72 + 0.1 * Math.sin(p.y * 2.6))) : 0.9)
    return new Kit().add(bean(), paint, { at: [-0.42, 0.1, 0.2], turn: [-0.25, -0.2, 0.45], scale: 0.8 }).add(bean(), paint, { at: [0.55, -0.12, -0.1], turn: [-0.5, 0.35, -0.5], scale: 0.74 })
  },
  chocolate: () => {
    const kit = new Kit().add(new RoundedBoxGeometry(1.5, 0.22, 2.1, 2, 0.05), '#3a1d10')
    for (const x of [-0.37, 0.37]) for (const z of [-0.68, 0, 0.68]) kit.add(press(new BoxGeometry(0.66, 0.2, 0.6, 2, 2, 2), (p) => { if (p.y > 0) { p.x *= 0.8; p.z *= 0.8 } }), '#54290f', { at: [x, 0.19, z] })
    return kit
  },
  vanilla: () => {
    const kit = new Kit()
    for (const [z, lean] of [[0.1, 0.12], [-0.1, -0.15]] as const) kit.add(rod([[-1, -0.42, z], [-0.3, -0.3, z + lean], [0.4, -0.5, z], [1.05, -0.25, z - lean]], (t) => 0.02 + 0.075 * Math.sin(Math.PI * Math.min(1, t + 0.06)) ** 0.4, 40, 10), '#3a2013')
    for (let i = 0; i < 6; i++) kit.add(leaf(0.3, { curl: -0.1, tip: 1.6 }), (p) => mix('#f0d774', '#fffbe6', smooth(0, 0.5, p.y)), { at: [0, -0.1, 0.1], turn: [1.05, (i * Math.PI) / 3, 0], scale: 0.72 })
    return kit.add(spun([[0, -0.1], [0.12, 0], [0.16, 0.25], [0.26, 0.36]], 18), '#f6cf4e', { at: [0, -0.05, 0.1] })
  },
  cheese: () => {
    const wedge = new Shape()
    wedge.moveTo(-0.95, -0.42); wedge.lineTo(0.95, -0.42); wedge.lineTo(0.95, 0.42); wedge.lineTo(-0.95, 0.42)
    const body = press(new ExtrudeGeometry(wedge, { depth: 1.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, steps: 6, curveSegments: 4 }), (p) => { const t = (p.x + 0.99) / 1.98; p.z = (p.z - 0.65) * (0.06 + 0.94 * t) })
    const kit = new Kit().add(body, (p) => (p.x > 0.95 ? tint('#e0871a') : mix('#f7b928', '#ffd75c', smooth(-0.4, 0.5, p.y))))
    const hole = (at: Triple, scale: number, flat: Triple) => kit.add(ball(18, 12), '#d98d12', { at, scale: flat.map((side) => side * scale) as Triple })
    hole([0.45, 0.45, 0.12], 0.19, [1, 0.12, 1]); hole([0.05, 0.45, -0.1], 0.12, [1, 0.12, 1]); hole([0.72, 0.45, -0.3], 0.13, [1, 0.12, 1])
    for (const [x, y, r] of [[0.5, 0.08, 0.2], [0, -0.16, 0.14], [0.78, -0.2, 0.11], [-0.35, 0.12, 0.09]] as const) kit.add(ball(18, 12), '#d98d12', { at: [x, y, 0.685 * (0.06 + 0.94 * ((x + 0.99) / 1.98))], turn: [0, -0.31, 0], scale: [r, r, 0.03] })
    return kit
  },
  sweet: () => blocks((p) => mix('#dfe6ea', '#ffffff', 0.6 + 0.6 * bumps(p, 41)), [[[-0.52, -0.3, 0.05], 0.15], [[0.54, -0.3, -0.05], -0.25], [[0.02, 0.56, 0], 0.6]], 0.1, [0.92, 0.84, 0.92]),
  toffee: () => blocks((p) => mix('#a9561a', '#eba549', smooth(-0.5, 0.5, p.y + p.x * 0.3)), [[[-0.48, -0.25, 0.1], 0.3], [[0.5, -0.25, -0.1], -0.2], [[0, 0.42, 0], 0.7]], 0.2, [0.9, 0.62, 0.9]),
  candy: () => {
    const kit = new Kit().add(ball(80, 64), (p) => mix('#fff3f7', '#ff4f8b', smooth(-0.12, 0.12, Math.sin(Math.atan2(p.z, p.y) * 5 + p.x * 3.4))), { scale: [0.68, 0.62, 0.62] })
    for (const side of [-1, 1])
      kit.add(press(new ConeGeometry(0.5, 0.62, 44, 4, true), (p) => { const k = 1 + 0.16 * Math.cos(Math.atan2(p.z, p.x) * 11); p.x *= k; p.z *= k * 0.62 }), (p) => mix('#ffd0e0', '#ff6a9d', smooth(-0.3, 0.3, p.y)), { at: [side * 0.92, 0, 0], turn: [0, 0, side * Math.PI / 2], scale: 1 })
    return kit
  },
  creamy: () => {
    const points: Triple[] = Array.from({ length: 40 }, (_, i) => { const t = i / 39; const a = t * Math.PI * 7; const r = 0.62 * (1 - t) ** 0.85; return [Math.cos(a) * r, -0.6 + t * 1.5, Math.sin(a) * r] })
    return new Kit().add(rod(points, (t) => 0.34 * (1 - t) ** 0.55 + 0.02, 180, 14), (p) => mix('#f0dfb8', '#fffdf3', smooth(-0.9, 0.5, p.y))).add(ball(20, 14), '#f5e8c8', { at: [0, -0.5, 0], scale: [0.7, 0.35, 0.7] })
  },
  nutty: () => new Kit()
    .add(press(ball(34, 26), (p) => { p.y *= 1 + 0.14 * smooth(0.3, 1, p.y); p.multiplyScalar(1 + 0.006 * Math.sin(Math.atan2(p.z, p.x) * 22)) }), (p) => mix('#8a4c1e', '#cf8a44', 0.5 + 0.35 * Math.sin(Math.atan2(p.z, p.x) * 22) + p.y * 0.2), { scale: 0.86 })
    .add(press(ball(34, 20), (p) => { if (p.y > -0.3) p.y = -0.3; p.multiplyScalar(1 + 0.02 * bumps(p, 20)) }), '#e0bb86', { scale: 0.895 }),
  chestnut: () => new Kit().add(
    press(ball(36, 28), (p) => { const r = Math.hypot(p.x, p.z); p.set(p.x, p.y * (p.y < 0 ? 0.5 : 0.78) + 0.28 * smooth(0.28, 0, r) * (p.y > 0 ? 1 : 0), p.z * 0.8) }),
    (p) => (p.y < -0.3 ? tint('#d9b98c') : mix('#4a1d0c', '#8c3d18', smooth(-0.2, 0.9, p.y + Math.sin(Math.atan2(p.z, p.x) * 24) * 0.06)))),
  hashy: () => {
    const lump: Paint = (p) => mix('#2d1c10', '#6a4727', 0.5 + bumps(p, 9) * 0.45)
    const block = (size: Triple) => press(new RoundedBoxGeometry(...size, 6, 0.1), (p) => { p.addScaledVector(new Vector3(p.x, p.y, p.z).normalize(), 0.03 * bumps(p, 7)) })
    return new Kit().add(block([1.7, 0.5, 1.15]), lump, { at: [0, -0.3, 0] }).add(block([1.1, 0.42, 0.8]), lump, { at: [-0.12, 0.2, 0], turn: [0, 0.5, 0.05] }).add(press(ball(26, 18), (p) => { p.multiplyScalar(1 + 0.05 * bumps(p, 6)) }), lump, { at: [0.55, 0.14, 0.24], scale: 0.24 })
  },
  diesel: () => {
    const red = '#d8231d'
    const kit = new Kit().add(new RoundedBoxGeometry(1.3, 1.5, 0.58, 4, 0.12), (p) => mix('#a81512', '#e9352b', smooth(-0.7, 0.7, p.y)))
    for (const z of [0.3, -0.3]) for (const lean of [0.72, -0.72]) kit.add(new RoundedBoxGeometry(0.13, 1.35, 0.07, 2, 0.03), '#b91a16', { at: [0, -0.05, z], turn: [0, 0, lean] })
    for (const z of [-0.17, 0, 0.17]) kit.add(rod([[-0.42, 0.7, z], [-0.36, 0.98, z], [0.1, 0.98, z], [0.16, 0.7, z]], 0.05), red)
    return kit.add(new CylinderGeometry(0.13, 0.15, 0.36, 20), '#1b1b1b', { at: [0.5, 0.84, 0], turn: [0, 0, -0.5] }).add(new CylinderGeometry(0.17, 0.17, 0.12, 20), '#333', { at: [0.59, 1.01, 0], turn: [0, 0, -0.5] })
  },
  fuel: () => drop('#ffc24a', '#7a3a06'),
  gassy: () => drop('#ffc24a', '#7a3a06'),
  skunky: skunk,

  // Words for a feeling in the nose, not for a thing.
  pungent: () => {
    const kit = new Kit().add(ball(18, 12), '#b9c900', { scale: 0.5 })
    spread(46, (direction) => kit.add(new ConeGeometry(0.17, 0.62, 10), (p) => mix('#a3b800', '#f6ff6a', smooth(-0.3, 0.3, p.y)), { at: direction.map((side) => side * 0.72) as Triple, along: direction }))
    return kit
  },
  musky: () => {
    const kit = new Kit().add(ball(18, 12), '#5d4a52', { scale: 0.74 })
    spread(420, ([x, y, z], i) => kit.add(new ConeGeometry(0.05, 0.36, 4), (p) => mix('#6b545e', '#c9aeb6', smooth(-0.1, 0.18, p.y)), { at: [x * 0.86, y * 0.86, z * 0.86], along: [x + Math.sin(i) * 0.35, y - 0.35, z + Math.cos(i * 1.7) * 0.35] }))
    return kit
  },
} satisfies Record<string, () => Kit>

export type Smell = keyof typeof BUILD
export const SMELLS = Object.keys(BUILD) as Smell[]
export const isSmell = (word: string): word is Smell => word in BUILD
export const buildSmell = (smell: Smell): BufferGeometry => BUILD[smell]().done()
