/**
 * Decides where every part of the bud sits. Pure maths, no React and no WebGL:
 * same config and quality in, same numbers out.
 *
 * stem axis -> clusters in a golden-angle spiral -> calyxes in a golden-angle
 * spiral on each cluster -> leaves, pistils and trichomes growing from calyxes.
 */
import { Matrix4, Quaternion, Vector3 } from 'three'
import type { NuggetConfig, NuggetQuality } from './nuggetConfig'
import { between, createRng, GOLDEN_ANGLE, spread, type Rng } from './random'

export const PISTIL_VARIANTS = 5

export interface InstanceSet {
  count: number
  /** 16 floats per instance, column-major. */
  matrices: Float32Array
}

export interface NuggetLayout {
  /** shade: [light at base, light at tip] per instance, 0 dark..1 open. tint: [random, purple] per instance. */
  calyxes: InstanceSet & { shade: Float32Array; tint: Float32Array }
  leaves: InstanceSet & { shade: Float32Array; tint: Float32Array }
  /** Dark filler inside each cluster, so gaps between calyxes never show the page behind. */
  core: InstanceSet
  /** One set per curl shape. tint: random 0..1 per instance. */
  pistils: (InstanceSet & { tint: Float32Array })[]
  /** tint: random 0..1 per instance. */
  trichomes: InstanceSet & { shade: Float32Array; tint: Float32Array }
}

interface Lobe {
  center: Vector3
  axis: Vector3
  radius: number
  stretch: number
}

interface Calyx {
  position: Vector3
  normal: Vector3
  matrix: Matrix4
  size: number
  shadeBase: number
  shadeTip: number
  purple: number
}

const UP = new Vector3(0, 1, 0)

/** Radius of the silhouette at height t (0 bottom..1 top), smoothly interpolated. */
export function profileRadius(profile: NuggetConfig['shape']['profile'], t: number): number {
  const first = profile[0]
  const last = profile[profile.length - 1]
  if (!first || !last) return 0
  if (t <= first[0]) return first[1]
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1]!
    const b = profile[i]!
    if (t <= b[0]) {
      const k = (t - a[0]) / (b[0] - a[0] || 1)
      const s = k * k * (3 - 2 * k)
      return a[1] + (b[1] - a[1]) * s
    }
  }
  return last[1]
}

/**
 * Calyx skin in local space: base at the origin, tip near (0, 1, bend).
 * u runs around (0..1), v from base to tip. +z is the outward, keeled side.
 */
export function calyxPoint(u: number, v: number, plumpness: number, out = new Vector3()): Vector3 {
  const a = u * Math.PI * 2
  const body = 1.24 * Math.pow(v, 0.62) * Math.pow(1 - v, 1.28)
  const beak = 0.045 * v * Math.sqrt(Math.max(0, 1 - v))
  const facing = Math.max(0, Math.sin(a))
  const folds = 0.07 * Math.cos(a * 5 + 1 + v * 1.5) * v + 0.035 * Math.cos(a * 9 + v * 4)
  const keel = 0.2 * Math.pow(facing, 8) * Math.sin(v * Math.PI)
  const r = (body + beak) * plumpness * (1 + folds + keel)
  const bend = 0.3 * v * v * v - 0.1 * v
  return out.set(Math.cos(a) * r * 0.95, v, Math.sin(a) * r + bend)
}

const nu = new Vector3()
const nv = new Vector3()
const np = new Vector3()
export function calyxNormal(u: number, v: number, plumpness: number, out = new Vector3()): Vector3 {
  const e = 0.004
  const vv = Math.min(1 - 2 * e, Math.max(2 * e, v))
  calyxPoint(u, vv, plumpness, np)
  calyxPoint(u + e, vv, plumpness, nu).sub(np)
  calyxPoint(u, vv + e, plumpness, nv).sub(np)
  return out.crossVectors(nv, nu).normalize()
}

function buildLobes(cfg: NuggetConfig, rng: Rng): Lobe[] {
  const { shape } = cfg
  const lobes: Lobe[] = []
  for (let i = 0; i < shape.lobes; i++) {
    const t = Math.pow((i + 0.5) / shape.lobes, 0.92)
    const wild = shape.irregularity
    const angle = i * GOLDEN_ANGLE + spread(rng) * 0.35 * wild
    const envelope = profileRadius(shape.profile, t) * (1 + spread(rng) * 0.3 * wild)
    const radius = envelope * between(rng, shape.lobeSize[0], shape.lobeSize[1]) + 0.07
    const outward = new Vector3(Math.cos(angle), 0, Math.sin(angle))
    const center = axisPoint(cfg, t).addScaledVector(outward, Math.max(0, envelope - radius * (1.25 - shape.lobeReach * 0.5)))
    center.y += spread(rng) * 0.09 * wild
    const axis = outward.clone().addScaledVector(UP, 0.45 + t * 1.6).normalize()
    lobes.push({ center, axis, radius, stretch: between(rng, 1.25, 1.65) })
  }
  // The crown: one upright cluster closing the tip.
  lobes.push({ center: axisPoint(cfg, 0.96), axis: UP.clone(), radius: 0.2, stretch: 1.6 })
  return lobes
}

function axisPoint(cfg: NuggetConfig, t: number): Vector3 {
  const { height, bend } = cfg.shape
  return new Vector3(Math.sin(t * 2.4) * bend - bend * 0.5, (t - 0.5) * height, Math.sin(t * 3.6 + 1) * bend * 0.5)
}

/** < 1 means the point is inside the cluster. */
function lobeDepth(lobe: Lobe, p: Vector3, tmp: Vector3): number {
  tmp.subVectors(p, lobe.center)
  const along = tmp.dot(lobe.axis)
  return Math.sqrt(Math.max(0, tmp.lengthSq() - along * along) + (along / lobe.stretch) ** 2) / lobe.radius
}

function orient(direction: Vector3, outward: Vector3, q: Quaternion, m: Matrix4): Quaternion {
  const x = new Vector3().crossVectors(direction, outward)
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0).cross(direction)
  x.normalize()
  const z = new Vector3().crossVectors(x, direction)
  return q.setFromRotationMatrix(m.makeBasis(x, direction, z))
}

function buildCalyxes(cfg: NuggetConfig, quality: NuggetQuality, rng: Rng, lobes: Lobe[]): Calyx[] {
  const tmp = new Vector3()
  const q = new Quaternion()
  const basis = new Matrix4()
  const calyxes: Calyx[] = []
  const biggest = Math.max(...lobes.map((l) => l.radius))
  // Fewer calyxes are drawn larger, so a thinned-out bud still closes its surface.
  const grow = 1 / Math.sqrt(quality.calyxDensity)

  lobes.forEach((lobe) => {
    const relative = lobe.radius / biggest
    const n = Math.max(12, Math.round(cfg.calyx.perLobe * quality.calyxDensity * Math.pow(relative, 1.3)))
    const lobePurple = rng()
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * 1.85
      const ring = Math.sqrt(Math.max(0, 1 - y * y))
      const a = i * GOLDEN_ANGLE + spread(rng) * 0.4
      const side = new Vector3(1, 0, 0)
      if (Math.abs(lobe.axis.x) > 0.9) side.set(0, 0, 1)
      side.cross(lobe.axis).normalize()
      const other = new Vector3().crossVectors(lobe.axis, side)
      const normal = new Vector3()
        .addScaledVector(lobe.axis, y)
        .addScaledVector(side, Math.cos(a) * ring)
        .addScaledVector(other, Math.sin(a) * ring)
      const position = lobe.center
        .clone()
        .addScaledVector(normal, lobe.radius * between(rng, 0.84, 1.04))
        .addScaledVector(lobe.axis, y * lobe.radius * (lobe.stretch - 1))
      if (lobes.some((other) => other !== lobe && lobeDepth(other, position, tmp) < 0.68)) continue

      const size =
        between(rng, cfg.calyx.size[0], cfg.calyx.size[1]) * (0.72 + 0.28 * relative) * grow * (y > 0.8 ? 0.85 : 1)
      const direction = normal
        .clone()
        .multiplyScalar(0.62)
        .addScaledVector(UP, cfg.calyx.upsweep)
        .addScaledVector(lobe.axis, 0.3)
        .add(tmp.set(spread(rng), spread(rng), spread(rng)).multiplyScalar(cfg.calyx.disorder))
        .normalize()
      const sunk = position.clone().addScaledVector(direction, -size * 0.45)
      const wide = size * between(rng, 0.68, 1.12)
      const matrix = new Matrix4().compose(
        sunk,
        orient(direction, normal, q, basis),
        new Vector3(wide, size, wide * between(rng, 0.85, 1.05)),
      )
      const patch = Math.sin(position.y * 2.1 + position.x * 2.7 + 0.6) * 0.5 + 0.5
      const purple = Math.max(0, Math.min(1, (0.55 * patch + 0.45 * lobePurple + spread(rng) * 0.18 - (1 - cfg.colors.purpleAmount)) * 3.2))
      calyxes.push({ position: sunk, normal, matrix, size, shadeBase: 1, shadeTip: 1, purple })
    }
  })
  shadeCalyxes(calyxes, cfg.surface.occlusion)
  return calyxes
}

/** Ambient occlusion with one sphere per calyx (Quilez' analytic sphere term). */
function shadeCalyxes(calyxes: Calyx[], strength: number): void {
  const centers = calyxes.map((c) => new Vector3(0, 0.45, 0).applyMatrix4(c.matrix))
  const d = new Vector3()
  const reach = 0.75
  const occlusionAt = (self: number, p: Vector3, n: Vector3): number => {
    let sum = 0
    for (let j = 0; j < centers.length; j++) {
      if (j === self) continue
      d.subVectors(centers[j]!, p)
      const d2 = d.lengthSq()
      if (d2 > reach * reach) continue
      const r = calyxes[j]!.size * 0.38
      const cos = d.dot(n) / Math.sqrt(d2 + 1e-6)
      sum += Math.max(0, cos * 0.75 + 0.25) * Math.min(1, (r * r) / (d2 + 1e-4))
    }
    return Math.exp(-sum * 0.62 * strength)
  }
  const tip = new Vector3()
  const base = new Vector3()
  calyxes.forEach((c, i) => {
    tip.set(0, 0.95, 0.06).applyMatrix4(c.matrix)
    base.set(0, 0.35, 0.4).applyMatrix4(c.matrix)
    c.shadeTip = occlusionAt(i, tip, c.normal)
    c.shadeBase = Math.min(c.shadeTip, occlusionAt(i, base, c.normal))
  })
}

const allocate = (count: number): InstanceSet => ({ count, matrices: new Float32Array(count * 16) })

/** Picks an exposed calyx; hidden ones are skipped so no geometry is wasted. */
function pickExposed(calyxes: Calyx[], rng: Rng, threshold: number): Calyx | null {
  for (let tries = 0; tries < 12; tries++) {
    const c = calyxes[Math.floor(rng() * calyxes.length)]
    if (c && c.shadeTip > threshold * rng()) return c
  }
  return calyxes[0] ?? null
}

export function buildNuggetLayout(cfg: NuggetConfig, quality: NuggetQuality): NuggetLayout {
  const rng = createRng(cfg.seed)
  const lobes = buildLobes(cfg, rng)
  const calyxList = buildCalyxes(cfg, quality, rng, lobes)

  const calyxes = {
    ...allocate(calyxList.length),
    shade: new Float32Array(calyxList.length * 2),
    tint: new Float32Array(calyxList.length * 2),
  }
  calyxList.forEach((c, i) => {
    c.matrix.toArray(calyxes.matrices, i * 16)
    calyxes.shade.set([c.shadeBase, c.shadeTip], i * 2)
    calyxes.tint.set([rng(), c.purple], i * 2)
  })

  const q = new Quaternion()
  const basis = new Matrix4()
  const m = new Matrix4()

  const core = allocate(lobes.length)
  lobes.forEach((lobe, i) => {
    const r = lobe.radius * 0.76
    m.compose(lobe.center, q.setFromUnitVectors(UP, lobe.axis), new Vector3(r, r * lobe.stretch, r))
    m.toArray(core.matrices, i * 16)
  })

  const jitter = new Vector3()

  const leafCount = calyxList.length ? quality.leaves : 0
  const leaves = { ...allocate(leafCount), shade: new Float32Array(leafCount * 2), tint: new Float32Array(leafCount * 2) }
  const leafMatrices: Matrix4[] = []
  for (let i = 0; i < leafCount; i++) {
    const c = pickExposed(calyxList, rng, 0.7)!
    // Mostly short trimmed tips, a few long ones.
    const length = cfg.leaves.length[0] + (cfg.leaves.length[1] - cfg.leaves.length[0]) * Math.pow(rng(), 1.8)
    const direction = c.normal
      .clone()
      .multiplyScalar(0.62)
      .addScaledVector(UP, between(rng, 0.25, 0.95))
      .add(jitter.set(spread(rng), spread(rng) * 0.5, spread(rng)).multiplyScalar(0.55))
      .normalize()
    const base = c.position.clone().addScaledVector(direction, -length * 0.12)
    m.compose(base, orient(direction, c.normal, q, basis), new Vector3(length, length, length))
    m.toArray(leaves.matrices, i * 16)
    leafMatrices.push(m.clone())
    leaves.shade.set([c.shadeBase * 0.7, Math.min(1, c.shadeTip * 1.15)], i * 2)
    leaves.tint.set([rng(), Math.min(1, c.purple * 0.8 + (rng() < 0.2 ? 0.5 : 0))], i * 2)
  }

  const pistilGroups: { m: Matrix4; tint: number }[][] = Array.from({ length: PISTIL_VARIANTS }, () => [])
  const pistilCount = calyxList.length ? quality.pistils : 0
  let made = 0
  while (made < pistilCount) {
    const c = pickExposed(calyxList, rng, 0.9)!
    // Hairs come in pairs from one calyx, like the two stigmas of a real flower.
    for (let k = 0; k < 2 && made < pistilCount; k++, made++) {
      const length = between(rng, cfg.pistils.length[0], cfg.pistils.length[1])
      const start = new Vector3(0, 0.9, 0.05).applyMatrix4(c.matrix)
      const direction = new Vector3(0, 1, 0)
        .transformDirection(c.matrix)
        .multiplyScalar(0.4)
        .addScaledVector(c.normal, 0.3)
        .add(jitter.set(spread(rng), spread(rng), spread(rng)).multiplyScalar(1.1))
        .normalize()
      orient(direction, c.normal, q, basis)
      // Curl back towards the surface, give or take a quarter turn.
      q.multiply(new Quaternion().setFromAxisAngle(UP, Math.PI + spread(rng) * 1.6))
      const group = pistilGroups[Math.floor(rng() * PISTIL_VARIANTS)]!
      group.push({ m: new Matrix4().compose(start, q, new Vector3(length, length, length)), tint: rng() })
    }
  }
  const pistils = pistilGroups.map((group) => {
    const set = { ...allocate(group.length), tint: new Float32Array(group.length) }
    group.forEach((p, i) => {
      p.m.toArray(set.matrices, i * 16)
      set.tint[i] = p.tint
    })
    return set
  })

  const trichomes = buildTrichomes(cfg, quality, rng, calyxList, leafMatrices, leaves.shade)
  return { calyxes, leaves, core, pistils, trichomes }
}

function buildTrichomes(
  cfg: NuggetConfig,
  quality: NuggetQuality,
  rng: Rng,
  calyxList: Calyx[],
  leafMatrices: Matrix4[],
  leafShade: Float32Array,
): NuggetLayout['trichomes'] {
  const wanted = calyxList.length ? quality.trichomes : 0
  const set = { ...allocate(wanted), shade: new Float32Array(wanted), tint: new Float32Array(wanted) }
  const onLeaves = leafMatrices.length ? Math.round(wanted * 0.1) : 0
  const { stalkLength, headRadius } = cfg.trichomes
  const p = new Vector3()
  const n = new Vector3()
  const q = new Quaternion()
  const m = new Matrix4()
  const lean = new Vector3()

  for (let i = 0; i < wanted; i++) {
    let shade = 1
    if (i < onLeaves) {
      const index = Math.floor(rng() * leafMatrices.length)
      const leaf = leafMatrices[index]!
      const t = between(rng, 0.15, 0.97)
      const s = between(rng, -1, 1)
      leafPoint(t, s, cfg.leaves.width, cfg.leaves.curl, p).applyMatrix4(leaf)
      n.set(-s * 0.35, 0.1, 1).transformDirection(leaf)
      shade = leafShade[index * 2]! + (leafShade[index * 2 + 1]! - leafShade[index * 2]!) * t
    } else {
      // Retry until the spot is on the visible, outward half of an exposed calyx.
      for (let tries = 0; tries < 6; tries++) {
        const c = pickExposed(calyxList, rng, 0.85)!
        const u = rng()
        const v = 0.3 + 0.69 * Math.pow(rng(), 0.8)
        calyxNormal(u, v, cfg.calyx.plumpness, n).transformDirection(c.matrix)
        calyxPoint(u, v, cfg.calyx.plumpness, p).applyMatrix4(c.matrix)
        shade = c.shadeBase + (c.shadeTip - c.shadeBase) * Math.min(1, Math.max(0, (v - 0.3) / 0.6))
        if (n.dot(c.normal) > -0.1 && shade > 0.2) break
      }
    }
    n.add(lean.set(spread(rng), spread(rng), spread(rng)).multiplyScalar(0.4)).normalize()
    const stalk = between(rng, stalkLength[0], stalkLength[1]) * quality.detailScale
    const head = between(rng, headRadius[0], headRadius[1]) * quality.detailScale
    q.setFromUnitVectors(UP, n)
    // x and z scale the head, y scales the stalk; the shader keeps the head round.
    m.compose(p, q, lean.set(head, stalk, head))
    m.toArray(set.matrices, i * 16)
    set.shade[i] = shade
    set.tint[i] = rng()
  }
  return set
}

/** Sugar leaf surface in local space: t from base to tip, s from -1 (left edge) to 1 (right edge). */
export function leafPoint(t: number, s: number, width: number, curl: number, out = new Vector3()): Vector3 {
  const half = leafHalfWidth(t) * width
  const fold = Math.abs(s) * half * 0.7
  return out.set(s * half, t, fold - curl * (0.55 * t * t - 0.25 * t))
}

/** Lance shape, widest a third of the way up. */
export const leafHalfWidth = (t: number): number => 1.72 * Math.pow(Math.max(0, t) + 0.02, 0.6) * Math.pow(Math.max(0, 1 - t), 0.9)
