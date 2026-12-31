/** Letter widths of Fraunces Black at the site's display settings, in em, with the tight letter spacing included. */
const WIDTHS: [string, number][] = [
  ['ijl,', 0.253],
  ['-()', 0.305],
  ['ft', 0.34],
  ['s1I', 0.41],
  ['cerz', 0.435],
  ['agvxy', 0.48],
  ['o', 0.489],
  ['w', 0.743],
  ['m', 0.812],
  ['23456789', 0.565],
  ['0', 0.625],
  ['JSLFZ', 0.575],
  ['CEPTXY', 0.66],
  ['ABDGOQRUVN', 0.72],
  ['HK', 0.78],
  ['MW', 1.06],
]
const ORDINARY = 0.525

/** How wide a word is at a font size of 1em. Lets a heading fill the line on any screen without measuring in the browser. */
export const displayWidth = (text: string): number =>
  [...text].reduce((sum, letter) => sum + (WIDTHS.find(([letters]) => letters.includes(letter))?.[1] ?? ORDINARY), 0)

/** Widest part that cannot be broken over two lines. */
export const widestPart = (text: string): number => Math.max(...text.split(/(?<=-)|\s/).map(displayWidth))
