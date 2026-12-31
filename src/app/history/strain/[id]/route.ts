import type { StrainDetail } from '@/components/history/slim'
import { lineage } from '@/lib/data'
import { detailOf } from '../../detail'

export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => lineage.nodes.map(({ id }) => ({ id }))

/** Story and sources of one strain, loaded when a visitor selects it. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const detail: StrainDetail | null = detailOf((await params).id)
  return detail ? Response.json(detail) : new Response('Unknown strain', { status: 404 })
}
