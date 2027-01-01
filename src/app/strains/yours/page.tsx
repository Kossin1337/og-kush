import type { Metadata } from 'next'
import { jarTerpenes, labStrains, mapBlooms, mapSheet, starters } from '@/components/yours/data'
import { readJar, sharesOf, writeJar } from '@/components/yours/jar'
import JarView from '@/components/yours/JarView'
import { LABEL_STUDIES } from '@/components/yours/labels'
import { papers } from '@/lib/data'
import { SHARE_SIZE } from '@/lib/shareImage'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const jar = readJar(await searchParams)
  const title = jar.name ? `Your jar: ${jar.name}` : 'Your jar'
  const description =
    'Enter the terpenes from a label or lab report, watch them bloom, and see which tested strains overlap most.'
  const image = {
    url: `/strains/yours/poster${sharesOf(jar).length > 0 ? `?${writeJar(jar)}` : ''}`,
    ...SHARE_SIZE,
    alt: 'A bloom drawn from the terpenes a visitor entered',
  }
  return {
    title,
    description,
    alternates: { canonical: '/strains/yours' },
    openGraph: { title, description, siteName: 'OG Kush', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', images: [image] },
    // The address holds the numbers, so it is not passed on with requests for pictures or to other sites.
    referrer: 'strict-origin',
    // One page for search engines, not one for every jar.
    ...(writeJar(jar) && { robots: { index: false } }),
  }
}

const doubts = LABEL_STUDIES.flatMap(({ id, figure }) => {
  const paper = papers.find((one) => one.id === id)
  if (!paper) return []
  const { finding, interests, authors, year } = paper
  const limitations = [paper.limitations, interests].filter(Boolean).join(' ')
  return [{ figure, paper: { id, finding, limitations, authors, year } }]
})

export default async function YoursPage({ searchParams }: Props) {
  return (
    <JarView
      initial={readJar(await searchParams)}
      strains={labStrains}
      starters={starters}
      terpenes={jarTerpenes}
      map={{ blooms: mapBlooms, ...mapSheet }}
      doubts={doubts}
    />
  )
}
