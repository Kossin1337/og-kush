import type { Metadata } from 'next'
import BuildStory from '@/components/chemistry/BuildStory'
import NowOpen from '@/components/chemistry/NowOpen'
import { pathMolecules, pathSources, pathSteps } from '@/lib/chemistry'

export const metadata: Metadata = {
  title: 'How the plant builds terpenes, THC and CBD',
  description: 'Two five-carbon pieces become myrcene, limonene, pinene, and then THC and CBD. The same atoms, step by step in 3D, each with its paper.',
}

export default function ChemistryPage() {
  return (
    <>
      <BuildStory steps={pathSteps} molecules={pathMolecules} sources={pathSources} />
      <NowOpen steps={pathSteps} />
    </>
  )
}
