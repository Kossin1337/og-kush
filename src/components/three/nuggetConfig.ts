/**
 * Every look parameter of the hero bud lives here.
 * Units: the bud is about 3 units tall and centred on the origin. Colours are sRGB hex.
 */
export interface NuggetQuality {
  /** Multiplies calyx count. */
  calyxDensity: number
  leaves: number
  pistils: number
  trichomes: number
  /** Thickens hairs and trichomes so they survive on small canvases. */
  detailScale: number
  /** Upper limit for device pixel ratio. */
  maxDpr: number
  /** 0 turns real-time shadows off (baked occlusion stays). */
  shadowMapSize: number
}

export interface NuggetConfig {
  /** Change this to get a different bud with the same character. */
  seed: number
  shape: {
    height: number
    /** Silhouette as [position 0 bottom..1 top, radius] pairs. */
    profile: readonly (readonly [number, number])[]
    /** Sideways lean of the main axis, so the bud is not symmetrical. */
    bend: number
    /** Number of small flower clusters spiralling up the stem. */
    lobes: number
    /** Cluster radius relative to the silhouette radius, [min, max]. */
    lobeSize: readonly [number, number]
    /** How far clusters stick out: 0 = smooth body, 1 = separate balls. */
    lobeReach: number
    /** Random size and position variation, 0..1. */
    irregularity: number
    stemLength: number
    stemRadius: number
  }
  calyx: {
    /** Calyxes per cluster before hidden ones are dropped. */
    perLobe: number
    /** Calyx length, [min, max]. */
    size: readonly [number, number]
    /** Swelling: 1 = slim, 1.4 = very plump. */
    plumpness: number
    /** 0 = pointing straight out, 1 = strongly combed upwards. */
    upsweep: number
    /** Random tilt; higher looks wilder and less like fish scales. */
    disorder: number
  }
  leaves: { length: readonly [number, number]; width: number; curl: number }
  pistils: { length: readonly [number, number]; radius: number }
  trichomes: {
    stalkLength: readonly [number, number]
    headRadius: readonly [number, number]
    /** Share of heads that have turned amber, 0..1. */
    amberShare: number
  }
  colors: {
    deep: string
    mid: string
    fresh: string
    purple: string
    /** Share of the surface that turns purple, 0..1. */
    purpleAmount: number
    leaf: string
    leafPurple: string
    pistils: readonly string[]
    stem: string
    frost: string
    trichome: string
    trichomeAmber: string
  }
  surface: {
    /** White dusting of tiny resin glands painted on the calyx skin, 0..1. */
    frost: number
    /** Extra white on edges that turn away from the viewer, 0..1. */
    edgeFrost: number
    roughness: number
    /** Strength of baked shadow in the gaps between calyxes. */
    occlusion: number
    /** Light glowing through thin calyx tips. */
    translucency: number
  }
  light: {
    exposure: number
    key: { color: string; intensity: number; position: readonly [number, number, number] }
    rimLeft: { color: string; intensity: number; position: readonly [number, number, number] }
    rimRight: { color: string; intensity: number; position: readonly [number, number, number] }
    environment: number
  }
  motion: {
    /** Radians per second. */
    autoSpin: number
    /** Radians per pixel dragged. */
    dragSpeed: number
    /** Seconds until a flick has lost about 63 % of its speed. */
    inertia: number
    maxTilt: number
    /** Resting tilt of the whole bud. */
    lean: number
  }
  camera: {
    fov: number
    /** Magnification at full zoom. */
    closest: number
    /** The camera never comes nearer than this to the centre of the bud. */
    minDistance: number
    /** Where full zoom looks, in world units. */
    target: readonly [number, number]
  }
  quality: { full: NuggetQuality; reduced: NuggetQuality }
  /** Canvas widths below this many CSS pixels use the reduced quality. */
  reducedBelowWidth: number
}

export const nuggetConfig: NuggetConfig = {
  seed: 420,
  shape: {
    height: 3,
    profile: [
      [0, 0.34],
      [0.14, 0.7],
      [0.3, 0.88],
      [0.5, 0.78],
      [0.7, 0.6],
      [0.88, 0.38],
      [1, 0.16],
    ],
    bend: 0.14,
    lobes: 26,
    lobeSize: [0.4, 0.58],
    lobeReach: 1.1,
    irregularity: 0.7,
    stemLength: 0.36,
    stemRadius: 0.07,
  },
  calyx: { perLobe: 200, size: [0.19, 0.42], plumpness: 0.84, upsweep: 1, disorder: 0.62 },
  leaves: { length: [0.2, 0.58], width: 0.2, curl: 0.3 },
  pistils: { length: [0.13, 0.36], radius: 0.0068 },
  trichomes: { stalkLength: [0.012, 0.03], headRadius: [0.0045, 0.0075], amberShare: 0.07 },
  colors: {
    deep: '#173009',
    mid: '#4c7a1c',
    fresh: '#a3cb45',
    purple: '#642a86',
    purpleAmount: 0.42,
    leaf: '#3d7a16',
    leafPurple: '#472558',
    pistils: ['#f07f1a', '#dc5a14', '#a83c0e', '#f6a43a', '#d98a3c'],
    stem: '#5c6a33',
    frost: '#f2f7ea',
    trichome: '#fbfff6',
    trichomeAmber: '#eeb35a',
  },
  surface: { frost: 0.74, edgeFrost: 0.24, roughness: 0.62, occlusion: 1, translucency: 0.35 },
  light: {
    exposure: 1,
    key: { color: '#fff4e0', intensity: 4.2, position: [-2.6, 4.2, 4.4] },
    rimLeft: { color: '#ffffff', intensity: 5, position: [-4.5, 1.5, -3.5] },
    rimRight: { color: '#f3fbff', intensity: 7, position: [4.5, 2.5, -3] },
    environment: 0.55,
  },
  motion: { autoSpin: 0.22, dragSpeed: 0.008, inertia: 0.9, maxTilt: 0.6, lean: -0.1 },
  camera: { fov: 26, closest: 4.6, minDistance: 3.4, target: [0.18, 0.3] },
  quality: {
    full: { calyxDensity: 1, leaves: 260, pistils: 640, trichomes: 29000, detailScale: 1, maxDpr: 2, shadowMapSize: 1536 },
    reduced: { calyxDensity: 0.95, leaves: 200, pistils: 440, trichomes: 15000, detailScale: 1.35, maxDpr: 1.5, shadowMapSize: 0 },
  },
  reducedBelowWidth: 480,
}
