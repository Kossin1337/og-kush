/** Where the bud sits in its stage. NuggetStage.module.scss repeats these numbers for the still image. */

/** World units that fill the height of the bud's box. */
export const BUD_FRAME = 3.9

/** On wide screens the bud starts below the links of the header, in CSS pixels. */
const HEADER = 72

/** Height of the bud's box in CSS pixels, and its middle as a share of the stage height from the top. */
export const budBox = (width: number, height: number): { height: number; center: number } =>
  width < height ? { height: Math.min(height * 0.465, width * 1.01), center: 0.517 } : { height: height * 0.88 - HEADER, center: 0.44 + HEADER / 2 / height }
