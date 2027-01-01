import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

export const SHARE_SIZE = { width: 1200, height: 630 }

/** Fraunces at its blackest and softest, letters and figures only. The image renderer reads no variable or WOFF2 fonts. */
export const shareFont = async () => ({
  name: 'Fraunces',
  data: await readFile(join(process.cwd(), 'src/assets/fraunces-share.ttf')),
  weight: 900 as const,
})

/** A strain's bloom as a PNG data address, because the image renderer does not read WebP. */
export async function shareBloom(id: string, size: number): Promise<string> {
  const png = await sharp(join(process.cwd(), `public/blooms/${id}.webp`)).resize(size, size, { fit: 'inside' }).png().toBuffer()
  return `data:image/png;base64,${png.toString('base64')}`
}
