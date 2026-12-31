/** Letter widths of the display face (Fraunces, black, soft) in em, measured in the browser at the h1 letter spacing. */
const WIDTHS: Record<string, number> = {
  '0': 0.625,
  '1': 0.416,
  '2': 0.573,
  '3': 0.529,
  '4': 0.585,
  '5': 0.537,
  '6': 0.58,
  '7': 0.494,
  '8': 0.585,
  '9': 0.588,
  a: 0.472,
  b: 0.511,
  c: 0.43,
  d: 0.512,
  e: 0.443,
  f: 0.345,
  g: 0.477,
  h: 0.536,
  i: 0.253,
  j: 0.243,
  k: 0.535,
  l: 0.253,
  m: 0.812,
  n: 0.536,
  o: 0.489,
  p: 0.52,
  q: 0.5,
  r: 0.417,
  s: 0.401,
  t: 0.331,
  u: 0.518,
  v: 0.466,
  w: 0.743,
  x: 0.493,
  y: 0.48,
  z: 0.424,
  A: 0.694,
  B: 0.678,
  C: 0.631,
  D: 0.734,
  E: 0.601,
  F: 0.564,
  G: 0.69,
  H: 0.78,
  I: 0.37,
  J: 0.51,
  K: 0.757,
  L: 0.57,
  M: 0.899,
  N: 0.719,
  O: 0.721,
  P: 0.659,
  Q: 0.711,
  R: 0.719,
  S: 0.559,
  T: 0.6,
  U: 0.688,
  V: 0.616,
  W: 0.983,
  X: 0.683,
  Y: 0.535,
  Z: 0.575,
  '#': 0.605,
  '-': 0.305,
  '(': 0.299,
  ')': 0.294,
  '.': 0.255,
  "'": 0.185,
  '’': 0.219,
  ' ': 0.138,
  '&': 0.697,
}
/** Room for kerning the table does not know about, and for letters it has not met. */
const SAFETY = 1.04
const UNKNOWN = 0.75

export const widthOf = (text: string): number =>
  [...text].reduce((sum, letter) => sum + (WIDTHS[letter] ?? UNKNOWN), 0) * SAFETY

export interface FittedName {
  /** The name broken where its two lines come out most equal. One entry when it is a single word. */
  lines: string[]
  /** Width in em on one line. */
  one: number
  /** Width in em of the longer of the lines. */
  two: number
}

/** Lets CSS set a strain's name as large as its page allows, without ever breaking a word. */
export function fitName(name: string): FittedName {
  const words = name.split(' ')
  const splits = words
    .slice(1)
    .map((_, index) => [words.slice(0, index + 1).join(' '), words.slice(index + 1).join(' ')])
  const widest = (lines: string[]) => Math.max(...lines.map(widthOf))
  const lines = splits.sort((a, b) => widest(a) - widest(b))[0] ?? [name]
  return { lines, one: widthOf(name), two: widest(lines) }
}
