/**
 * How the story page tells the history. An editor's choice, nothing more: every event of data/timeline.json opens from
 * its era, and every crossing named here is a link in data/lineage.json with a source we opened (see
 * tests/history-story.test.ts).
 */

/** Where the sun stands and what it colours: one light for each era, one day from dawn to the next noon. */
export interface Light {
  /** The brightest point of the sky, as parts of the window. */
  sun: readonly [number, number]
  /** From the sun outwards. */
  sky: readonly [string, string, string]
  sea: readonly [string, string, string, string]
  land: string
  /** Red, green and blue of the light around the planet. */
  halo: string
  /** Red, green and blue of the lines from parent to offspring. */
  line: string
  /** Words are dark on a bright sky, and light on a dark one. */
  dark: boolean
}

export const LIGHTS = {
  morning: { sun: [0.5, 0.3], sky: ['#c4ff78', '#82ec4c', '#32cd32'], sea: ['#ffffff', '#eefbd9', '#b9f585', '#4fd44a'], land: '#0c5226', halo: '247 255 226', line: '6 48 26', dark: false },
  dawn: { sun: [0.78, 0.1], sky: ['#fffbd9', '#e4fbb0', '#9fe96a'], sea: ['#c4ff78', '#82ec4c', '#32cd32', '#12932a'], land: '#0c5226', halo: '255 255 214', line: '6 48 26', dark: false },
  noon: { sun: [0.1, 0], sky: ['#eaffbd', '#8cef55', '#32cd32'], sea: ['#ffffff', '#def5d3', '#a6f07a', '#32cd32'], land: '#0c5226', halo: '247 255 226', line: '6 48 26', dark: false },
  gold: { sun: [0.66, 0.34], sky: ['#fff6b0', '#f1f26a', '#a8dc35'], sea: ['#c4ff78', '#82ec4c', '#32cd32', '#12932a'], land: '#0c5226', halo: '255 250 190', line: '6 48 26', dark: false },
  lamps: { sun: [0.5, 0.36], sky: ['#1fae2e', '#0d6d31', '#06391d'], sea: ['#f7fcf2', '#d9ffa6', '#8cef55', '#1fae2e'], land: '#0b4422', halo: '196 255 120', line: '6 48 26', dark: true },
  night: { sun: [0.5, 0.7], sky: ['#0d5a2b', '#073c20', '#042414'], sea: ['#c4ff78', '#82ec4c', '#32cd32', '#12932a'], land: '#0c5226', halo: '50 205 50', line: '247 252 242', dark: true },
  dusk: { sun: [0.68, 0.72], sky: ['#8a5bc4', '#4b2e7f', '#25143f'], sea: ['#e6ffb8', '#a4f562', '#3fd23a', '#12932a'], land: '#0c5226', halo: '205 160 255', line: '6 48 26', dark: true },
  day: { sun: [0.5, 0.2], sky: ['#ffffff', '#f7fcf2', '#c9f5ad'], sea: ['#c4ff78', '#82ec4c', '#32cd32', '#12932a'], land: '#0c5226', halo: '130 236 76', line: '6 48 26', dark: false },
} satisfies Record<string, Light>

/** Where the planet hangs. `x` and `y` are its middle and `r` its radius, in parts of the window's width and height. */
export interface Frame {
  x: number
  y: number
  r: number
}

interface Base {
  light: keyof typeof LIGHTS
  /** The point that faces the reader. */
  lon: number
  lat: number
  wide: Frame
  /**
   * On a phone the words stand above the planet or below it, and it fills the rest. `r` is in parts of the width, and
   * the place at `lon` and `lat` stands in the middle of what is left.
   */
  tall: { words: 'above' | 'below'; r: number; lon: number; lat: number }
}

export interface EraScene extends Base {
  kind: 'era'
  era: string
  /** Told on the planet. The others open with them. */
  events: string[]
}

export interface CrossScene extends Base {
  kind: 'cross'
  era: string
  child: string
  parents: string[]
  /** Said under the name. Only what the strain's own entry says. */
  text: string
  /** Where the parents meet and the child opens, and how large, in parts of the window's width, height and height. */
  meet: { x: number; y: number; size: number }
  /** Where the planet steps back to after the last crossing. `tall` is its radius on a phone, in parts of the width. */
  coda?: { lon: number; lat: number; wide: Frame; tall: number }
}

export interface OpeningScene extends Base {
  kind: 'opening'
}

export type Scene = OpeningScene | EraScene | CrossScene

export const SCENES: Scene[] = [
  { kind: 'opening', light: 'morning', lon: 20, lat: 20, wide: { x: 0.5, y: 1.62, r: 1.14 }, tall: { words: 'above', r: 1.0, lon: -20, lat: 42 } },
  {
    kind: 'era',
    era: 'era-origins-and-early-use',
    events: ['domestication', 'yanghai-tomb', 'jirzankal-braziers'],
    light: 'dawn',
    lon: 122,
    lat: 30,
    wide: { x: 0.86, y: 0.6, r: 0.74 },
    tall: { words: 'below', r: 0.72, lon: 100, lat: 36 },
  },
  {
    kind: 'era',
    era: 'era-landraces-travel-the-world',
    events: ['hemp-new-spain', 'ganja-jamaica', 'tax-act-1937'],
    light: 'noon',
    lon: -126,
    lat: 14,
    wide: { x: 0.1, y: 0.62, r: 0.72 },
    tall: { words: 'above', r: 0.8, lon: -86, lat: 26 },
  },
  {
    kind: 'era',
    era: 'era-hippie-trail-and-first-breeders',
    events: ['hippie-trail', 'thai-sticks', 'nepal-licences'],
    light: 'gold',
    lon: 88,
    lat: -20,
    wide: { x: 0.5, y: 1.55, r: 1.05 },
    tall: { words: 'below', r: 0.8, lon: 90, lat: 26 },
  },
  {
    kind: 'cross',
    era: 'era-hippie-trail-and-first-breeders',
    child: 'skunk-1',
    parents: ['afghani', 'acapulco-gold', 'colombian-gold'],
    text: 'Plants from three continents, crossed in California. Its breeder then took the seeds to the Netherlands.',
    light: 'gold',
    lon: -98,
    lat: -6,
    wide: { x: 0.78, y: 1.1, r: 0.66 },
    tall: { words: 'above', r: 0.85, lon: -104, lat: 30 },
    meet: { x: 0.7, y: 0.33, size: 0.46 },
  },
  {
    kind: 'era',
    era: 'era-dutch-seed-banks',
    events: ['seed-bank', 'first-cannabis-cup', 'cheese-uk'],
    light: 'lamps',
    lon: 5,
    lat: 72,
    wide: { x: 0.78, y: 0.2, r: 0.66 },
    tall: { words: 'below', r: 0.95, lon: 4, lat: 50 },
  },
  {
    kind: 'cross',
    era: 'era-dutch-seed-banks',
    child: 'super-silver-haze',
    parents: ['skunk-1', 'northern-lights', 'haze'],
    text: 'Skunk #1 and Haze come from Santa Cruz, Northern Lights by legend from an island near Seattle. All three met in Amsterdam.',
    light: 'lamps',
    lon: -44,
    lat: 10,
    wide: { x: 0.5, y: 1.36, r: 0.92 },
    tall: { words: 'above', r: 0.9, lon: -20, lat: 52 },
    meet: { x: 0.5, y: 0.31, size: 0.44 },
  },
  {
    kind: 'era',
    era: 'era-chemdog-og-and-diesel-years',
    events: ['chemdog-1991', 'og-kush-la', 'prop-215'],
    light: 'night',
    lon: -66,
    lat: 26,
    wide: { x: 1.02, y: 0.75, r: 0.95 },
    tall: { words: 'below', r: 0.95, lon: -102, lat: 37 },
  },
  {
    kind: 'cross',
    era: 'era-chemdog-og-and-diesel-years',
    child: 'sour-diesel',
    parents: ['chemdog', 'super-skunk'],
    text: 'Said to be an accident. Chemdog 91 is in nearly every account, but the father is still argued about.',
    light: 'night',
    lon: -46,
    lat: 8,
    wide: { x: 0.2, y: 1.14, r: 0.74 },
    tall: { words: 'above', r: 0.9, lon: -52, lat: 44 },
    meet: { x: 0.28, y: 0.33, size: 0.46 },
  },
  {
    kind: 'cross',
    era: 'era-chemdog-og-and-diesel-years',
    child: 'og-kush',
    parents: ['chemdog', 'lemon-thai', 'hindu-kush'],
    text: 'This is only the best-known theory, and Chemdog’s own grower denies it. The real parents are not known.',
    light: 'night',
    lon: -112,
    lat: 2,
    wide: { x: 0.84, y: 1.25, r: 0.8 },
    tall: { words: 'above', r: 0.9, lon: -112, lat: 34 },
    meet: { x: 0.78, y: 0.36, size: 0.5 },
  },
  {
    kind: 'era',
    era: 'era-cookies-era',
    events: ['draft-genome', 'rif-hybrids', 'uruguay'],
    light: 'dusk',
    lon: -44,
    lat: 8,
    wide: { x: 0.73, y: 0.46, r: 0.38 },
    tall: { words: 'below', r: 0.44, lon: -40, lat: 0 },
  },
  {
    kind: 'cross',
    era: 'era-cookies-era',
    child: 'girl-scout-cookies',
    parents: ['og-kush', 'f1-durb'],
    text: 'One side is agreed: OG Kush. What was in the other, a plant called F1 Durb, is still argued about.',
    light: 'dusk',
    lon: -118,
    lat: -29,
    wide: { x: 0.36, y: 2.32, r: 1.62 },
    tall: { words: 'above', r: 1.5, lon: -119, lat: 36.5 },
    meet: { x: 0.27, y: 0.33, size: 0.5 },
  },
  {
    kind: 'era',
    era: 'era-legal-markets-and-genomes',
    events: ['colorado-sales', 'thailand', 'us-rescheduling'],
    light: 'day',
    lon: -94,
    lat: 30,
    wide: { x: 0.22, y: 0.3, r: 0.5 },
    tall: { words: 'below', r: 0.85, lon: -95, lat: 36 },
  },
  {
    kind: 'cross',
    era: 'era-legal-markets-and-genomes',
    child: 'gelato',
    parents: ['sunset-sherbet', 'girl-scout-cookies'],
    text: 'Girl Scout Cookies crossed with its own offspring. The makers chose the best plants at a private tasting in June 2014.',
    light: 'day',
    lon: -122,
    lat: -26,
    wide: { x: 0.7, y: 2.26, r: 1.64 },
    tall: { words: 'above', r: 1.5, lon: -120, lat: 37 },
    meet: { x: 0.7, y: 0.33, size: 0.5 },
  },
  {
    kind: 'cross',
    era: 'era-legal-markets-and-genomes',
    child: 'runtz',
    parents: ['zkittlez', 'gelato'],
    text: 'Leafly made it strain of the year in 2020, and still says its exact parents are hard to confirm.',
    light: 'morning',
    lon: -116,
    lat: -24,
    wide: { x: 0.5, y: 2.03, r: 1.42 },
    tall: { words: 'above', r: 1.4, lon: -118, lat: 35 },
    meet: { x: 0.5, y: 0.36, size: 0.6 },
    coda: { lon: -100, lat: -4, wide: { x: 0.5, y: 1.2, r: 0.62 }, tall: 0.62 },
  },
]

/** When each era began, short enough for the time line at the foot of the story. */
export const ERA_START: Record<string, string> = {
  'era-origins-and-early-use': 'Stone Age',
  'era-landraces-travel-the-world': '1300s to 1937',
  'era-hippie-trail-and-first-breeders': '1950s to 1970s',
  'era-dutch-seed-banks': '1984 to 1993',
  'era-chemdog-og-and-diesel-years': '1990s',
  'era-cookies-era': '2007 to 2013',
  'era-legal-markets-and-genomes': '2012 to 2026',
}

/** The years each era covers, as people say them. Read off the dates of its events. */
export const ERA_YEARS: Record<string, string> = {
  'era-origins-and-early-use': 'From the early Neolithic to about 500 BCE',
  'era-landraces-travel-the-world': 'From the 14th century to 1937',
  'era-hippie-trail-and-first-breeders': 'From the late 1950s to 1979',
  'era-dutch-seed-banks': 'From 1984 to 1993',
  'era-chemdog-og-and-diesel-years': 'The 1990s',
  'era-cookies-era': 'From about 2007 to 2013',
  'era-legal-markets-and-genomes': 'From 2012 to 2026',
}

/** What the planet shows of an event that a source sets in a region rather than in a town. */
export const REGION = { event: 'domestication', name: 'East Asia', lon: 110, lat: 34, degrees: 13 }
/** Afghani is a name for the plants of a whole country, so it sets out from its middle. Lemon Thai has no known home. */
export const COUNTRY_HOMES: Record<string, { lon: number; lat: number }> = { afghani: { lon: 66, lat: 34 } }
