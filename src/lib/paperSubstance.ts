/**
 * What a paper tested: cannabis or cannabinoids, something from a plant without any cannabinoid, or both. Borneol rubbed
 * on skin is not evidence about cannabis, so pages that ask about cannabis keep the three apart. The last group is named
 * by what was not in it: besides pure terpenes it holds lavender oil, a mix of six terpenes, and capsules that were
 * mostly ginger.
 */
export type Substance = 'cannabis' | 'terpene' | 'both'

export const SUBSTANCES: Substance[] = ['cannabis', 'both', 'terpene']

export const SUBSTANCE_LABEL: Record<Substance, string> = {
  cannabis: 'Cannabis or cannabinoids',
  both: 'Terpenes with cannabinoids',
  terpene: 'Terpene, plant oil or mixture, no cannabis',
}

/** For tight places, such as filters. */
export const SUBSTANCE_SHORT: Record<Substance, string> = { cannabis: 'Cannabis', both: 'Both', terpene: 'No cannabis' }

/** No cannabis and no cannabinoid was given. Terpenes taken from cannabis and given without cannabinoids count too. */
const TERPENE = [
  'gertsch-2008-bcp-cb2',
  'klauke-2014-bcp-pain',
  'alizadeh-2022-bcp-food-addiction',
  'johnson-2023-myrcene-driving',
  'dold-2023-silexan-meta',
  'donelli-2019-lavender-meta',
  'harada-2018-linalool-odor',
  'do-vale-2002-myrcene',
  'myrcene-1991-neurobehavioral',
  'surendran-2021-myrcene-review',
  'ntp-2010-myrcene-tr557',
  'ntp-2026-alpha-pinene-tr606',
  'yang-2016-pinene-sleep',
  'lee-2017-pinene-memory-mice',
  'schwarz-2024-terpenes-pain',
  'schwarz-2025-terpene-blends',
  'meehan-atrash-2017-dabbing',
  'audrain-2014-oxidized-terpenes-allergy',
  'fernandes-2007-humulene',
  'dalavaye-2024-humulene-review',
  'ito-2013-terpinolene',
  'goel-2016-nerolidol',
  'eddin-2022-bisabolol-review',
  'yang-2016-guaiol-lung-cells',
  'sousa-2023-ocimene',
  'alayoubi-2025-myrcene-neuropathic',
  'ntp-1990-limonene-tr347',
  'hagvall-2018-oxidized-geraniol',
  'shim-2019-bcp-hpylori',
  'miller-2013-limonene-breast',
  'falk-filipsson-1993-limonene-inhalation',
  'falk-1990-pinene-uptake',
  'ikei-2016-pinene-hrv',
  'hoferl-2006-linalool-stress',
  'ricci-2022-geraniol-ibs',
  'henley-2007-gynecomastia',
  'juergens-2003-cineole-asthma',
  'worth-2009-cineole-copd',
  'wang-2017-borneol-analgesia',
  'vallianou-2011-camphene-lipids',
  'hawkins-2020-lavender-endocrine',
  'chua-2013-terpene-stones',
  'schepetkin-2022-farnesene-neutrophils',
  'turkez-2014-farnesene-neurons',
  'kehrl-2004-cineole-sinusitis',
  'fischer-2013-cineole-bronchitis',
  'worth-2012-cineole-asthma',
  'hu-2025-cineole-chronic-sinusitis',
  'sai-chandar-2021-eucalyptus-seizures',
  'xu-2021-borneol-stroke',
  'tariq-2026-borneol-stroke-review',
  'romics-2011-terpenes-stone-fragments',
  'djaladat-2009-terpenes-stone-fragments',
  'baleka-mutombo-2019-terpene-spray-cervix',
  'jacob-2011-bisabolol-allergy-children',
  'xiao-2025-pinene-blood-liver',
  'gadotti-2021-camphene-bisabolol-pain',
  'lan-2026-ocimene-anxiety',
  'cooper-2020-farnesene-vaping-reward',
  'acha-2025-terpinolene-nerve-pain',
  'sadibolova-2019-sesquiterpenes-liver-enzymes',
  'kasper-2025-silexan-depression',
  'seifritz-2021-silexan-abuse',
  'moller-2021-silexan-driving',
  'shen-2026-lavender-sleep-meta',
  'guo-2020-aromatherapy-surgery-meta',
  'franco-2016-lavender-unscented',
  'czakert-2024-citrus-pine',
  'vigushin-1998-limonene-cancer-phase1',
  'nojgaard-2005-limonene-ozone-eyes',
  'schubert-2023-terpene-patch-tests',
  'filipsson-1996-turpentine-inhalation',
  'ho-2026-bcp-breath-hold',
  'you-2024-shingles-pain',
  'woo-2024-terpene-vape-aging',
]

/** Terpenes were tested with cannabinoids or next to them, or a review covers such tests. */
const BOTH = [
  'spindle-2024-limonene-thc',
  'pinene-thc-2025-memory',
  'santiago-2019-absence-entourage',
  'finlay-2020-no-entourage',
  'heblinski-2020-trp',
  'lavigne-2021-cannabimimetic',
  'raz-2023-cb1-synergy',
  'raz-2026-cb1-cb2-synergy',
  'carey-2024-terpenes-thc-rats',
  'wiley-2024-minor-cannabinoids-terpenes',
  'russo-2011-taming-thc',
  'andre-2024-entourage-review',
  'donzelli-2026-entourage-sr',
  'cogan-2026-entourage-clinical',
  'wang-2025-cbd-terpenes-sleep',
  'meehan-atrash-2019-aerosol',
  'mcdougall-2022-myrcene-arthritis',
  'moore-2026-pinene-limonene-attention',
  'dvorakova-2022-neurons',
  'murina-2025-cbd-myrcene-gel',
  'parrella-2026-autism-cbd',
]

const LISTED = new Map<string, Substance>([
  ...TERPENE.map((id) => [id, 'terpene'] as const),
  ...BOTH.map((id) => [id, 'both'] as const),
])

/** Everything not listed above is about cannabis itself. A test makes sure of that for every paper. */
export const substanceOf = ({ id }: { id: string }): Substance => LISTED.get(id) ?? 'cannabis'

export const SUBSTANCE_IDS = { terpene: TERPENE, both: BOTH }
