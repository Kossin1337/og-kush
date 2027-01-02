import { CROWDS, markedIn } from '@/components/research/crowds'
import { TOGETHER } from '@/components/research/crowds'
import { shortCite } from '@/components/research/paperInfo'
import { type Finding, findingsFor, humanReach, type HumanReach, outcomeLabel, type Outcome } from '@/components/terpenes/findings'
import { EVIDENCE_LABEL, papers, terpenes } from '@/lib/data'
import type { Subject } from '@/lib/paperFilters'
import { isFaint } from '@/lib/paperResult'
import { terpeneLabel } from '@/lib/strainTerpenes'
import { TOOK_PART } from '@/lib/topicPages'
import type { Paper } from '@/lib/types'

/**
 * What was tested with the main terpenes of a strain. Everything here belongs to a terpene and its papers. Nothing in
 * this file knows which strain is shown, so nothing can claim anything about it.
 */

/** People in papers that no topic page uses. Every number stands in the paper's own entry, which a test checks. */
export const MORE_COUNTS: Record<string, number> = {
  'audrain-2014-oxidized-terpenes-allergy': 4731,
  'hagvall-2018-oxidized-geraniol': 1476,
  'hawkins-2020-lavender-endocrine': 11,
  'ikei-2016-pinene-hrv': 13,
  'okey-2023-indica-sativa-effects': 101,
  'seifritz-2021-silexan-abuse': 40,
  'schubert-2023-terpene-patch-tests': 5511,
  'nojgaard-2005-limonene-ozone-eyes': 10,
  'filipsson-1996-turpentine-inhalation': 8,
  'ho-2026-bcp-breath-hold': 14,
  'xiao-2025-pinene-blood-liver': 953,
  'jacob-2011-bisabolol-allergy-children': 7,
  'baleka-mutombo-2019-terpene-spray-cervix': 327,
  'sai-chandar-2021-eucalyptus-seizures': 17,
}

/**
 * What each finding asked or saw, in a few words: a strain page sums a terpene up, and the page of the terpene holds every
 * finding in full. The verdict stands beside it, so a topic names the question and never answers it better than the paper.
 * Keyed by the papers of the finding. A finding without an entry shows its full text instead.
 */
export const TOPIC: Record<string, string> = {
  'wang-2026-borneol-thrombectomy': 'Stroke with the clot removed, in a mix',
  'fu-2024-borneol-tablet-stroke': 'Stroke, in a tablet with a medicine',
  'xu-2019-borneol-stroke-doses,wang-2026-cilostazol-borneol-stroke': 'Stroke, in two smaller trials',
  'xu-2019-borneol-stroke-doses': 'Side effects of a drip after a stroke',
  'chen-2016-borneol-cold-sensor': 'Tears in guinea pigs',
  'sima-2025-cineole-nasal-polyps': 'Nasal polyps after surgery, in a mix',
  'kim-2014-cineole-before-injection': 'Before an injection, from its smell',
  'pfaar-2023-plant-oil-capsules-sinus': 'Viral sinus infection, in a mix',
  'dreher-2025-plant-oil-capsules-covid': 'Cough with COVID-19, in a mix',
  'moss-2012-rosemary-cineole-blood': 'Mental tasks in a scented room',
  'tibballs-1995-eucalyptus-children,webb-1993-eucalyptus-children-queensland': 'Children who swallowed eucalyptus oil',
  'panda-2021-eucalyptus-seizure-review': 'Seizures after eucalyptus oil',
  'flaman-2001-camphor-eucalyptus-children': 'Calls about children to a poison centre',
  'seol-2016-linalool-carpal-tunnel': 'A blood test, from its smell',
  'pei-2024-bcp-linalool-stress': 'A stress test, from its smell',
  'botvid-2026-linalool-skin-repeat-test': 'People with a known allergy to it',
  'sukakul-2026-oxidized-terpenes-asia-europe': 'Skin tests in Asia and Europe',
  'tamura-2026-limonene-memory-task': 'A memory task, from its smell',
  'elder-2026-thc-terpenes-review': 'A review of terpenes together with THC',
  'moedinger-2022-bcp-blood-levels': 'How much gets into the blood',
  'amalraj-2020-bcp-muscle-soreness': 'Sore muscles after exercise',
  'tarumi-2020-bcp-testosterone': 'Testosterone, from its smell',
  'papada-2020-mastic-oil-blood': 'How much gets into the blood, in an oil',
  'donelli-2023-forest-terpenes-anxiety': 'Anxiety on forest walks',
  'krevanko-2026-cannabis-workers-air': 'In the air where cannabis is grown',
  'maclaughlin-2024-nitrogen-storage-cannabis': 'Loss in storage',
  'irshad-2023-hemp-joint-smoke': 'In the smoke of a hemp joint',
  'zhao-2025-guaiol-immune-cells-lung': 'Lung tumours in mice',
  'johnson-2023-terpinolene-zebrafish': 'Fear in zebrafish',
  'borges-2026-humulene-zebrafish': 'Fear in zebrafish',
  'pichavant-2025-beta-pinene-ozone-mice': 'With ozone in the air, in mice',
  'xie-2010-limonene-toothpaste': 'Stains on teeth, in a toothpaste',
  'lee-2018-plant-oils-period-pain': 'Period pain, with plant oils',
  'haramshahi-2024-lavender-menopause': 'Menopause, with lavender oil',
  'meehan-atrash-2021-myrcene-vape': 'Harmful gases from dabs and vapes',
  'alizadeh-2022-bcp-food-addiction': 'Food addiction and appetite',
  'audrain-2014-oxidized-terpenes-allergy': 'Skin reactions once it is oxidized',
  'dalavaye-2024-humulene-review': 'A review of 340 articles found no study',
  'dold-2023-silexan-meta': 'Anxiety, with lavender oil',
  'donelli-2019-lavender-meta': 'Anxiety and blood pressure, with lavender',
  'falk-1990-pinene-uptake': 'When breathed in',
  'henley-2007-gynecomastia,hawkins-2020-lavender-endocrine': 'Breast tissue in boys, disputed',
  'hoferl-2006-linalool-stress': 'Stress, from its smell',
  'ikei-2016-pinene-hrv': 'Heart rate, from its smell',
  'johnson-2023-myrcene-driving': 'Driving in a simulator',
  'meehan-atrash-2017-dabbing': 'Harmful substances once heated for dabbing',
  'miller-2013-limonene-breast': 'Early breast cancer',
  'ntp-1990-limonene-tr347': 'Kidney tumours in male rats',
  'ntp-2010-myrcene-tr557': 'Tumours in male rats and male mice',
  'ntp-2026-alpha-pinene-tr606': 'Cancer in rats and mice',
  'okey-2023-indica-sativa-effects': 'Feelings people logged, by product label',
  'pinene-thc-2025-memory': 'Memory after THC',
  'shim-2019-bcp-hpylori': 'Stomach bacteria',
  'spindle-2024-limonene-thc': 'Anxiety after THC',
  'surendran-2021-myrcene-review': 'Sleepiness',
  'worth-2009-cineole-copd,juergens-2003-cineole-asthma': 'COPD and severe asthma',
  'kasper-2025-silexan-depression': 'Depression, with lavender oil',
  'moller-2021-silexan-driving': 'Driving after lavender oil',
  'seifritz-2021-silexan-abuse': 'Whether people like it as a drug',
  'shen-2026-lavender-sleep-meta': 'Sleep, with lavender oil',
  'guo-2020-aromatherapy-surgery-meta': 'Fear before surgery, with plant oils',
  'franco-2016-lavender-unscented': 'Mood before surgery, with lavender',
  'you-2024-shingles-pain': 'Nerve pain after shingles',
  'schubert-2023-terpene-patch-tests': 'Skin reactions, in a newer study',
  'czakert-2024-citrus-pine': 'Anxiety at the dentist, with plant oils',
  'vigushin-1998-limonene-cancer-phase1': 'Side effects of very large doses',
  'nojgaard-2005-limonene-ozone-eyes': 'Eyes, once it meets ozone',
  'filipsson-1996-turpentine-inhalation': 'Throat and airways, from turpentine',
  'ho-2026-bcp-breath-hold': 'Holding breath, in divers',
  'murina-2025-cbd-myrcene-gel': 'Vulvar pain, in a gel with CBD',
  'hu-2025-cineole-chronic-sinusitis': 'Sinus inflammation, in a mixture',
  'xiao-2025-pinene-blood-liver': 'Fatty liver, seen in a survey',
  'ricci-2022-geraniol-ibs': 'Irritable bowel, in capsules with ginger',
  'hagvall-2018-oxidized-geraniol': 'Skin reactions once it is oxidized',
  'kehrl-2004-cineole-sinusitis': 'Sinus infection, in capsules',
  'fischer-2013-cineole-bronchitis': 'Cough in bronchitis, in capsules',
  'worth-2012-cineole-asthma': 'Asthma, beside the usual medicines',
  'romics-2011-terpenes-stone-fragments': 'Kidney stones, in a mixture, one trial',
  'djaladat-2009-terpenes-stone-fragments': 'Kidney stones, in a mixture, another trial',
  'romics-2011-terpenes-stone-fragments,djaladat-2009-terpenes-stone-fragments': 'Kidney stones, in a mixture, two trials',
  'chua-2013-terpene-stones': 'Ureter stones, in a mixture',
  'tariq-2026-borneol-stroke-review,xu-2021-borneol-stroke': 'Stroke, by drip with another medicine',
  'wang-2017-borneol-analgesia': 'Pain after surgery, on the skin',
  'lan-2026-ocimene-anxiety': 'Anxious behaviour in mice',
  'cooper-2020-farnesene-vaping-reward': 'Reward in mice, as a vape flavour',
  'jacob-2011-bisabolol-allergy-children': 'Skin reactions in children',
  'sai-chandar-2021-eucalyptus-seizures': 'Seizures after swallowing the oil',
  'woo-2024-terpene-vape-aging': 'Vapour that has met ozone',
  'baleka-mutombo-2019-terpene-spray-cervix': 'Changes on the cervix, in a mixture',
  'kasper-2014-silexan-paroxetine,kasper-2016-silexan-anxiety-depression,kasper-2015-silexan-restlessness,kasper-2010-silexan-anxiety-sleep': 'Anxiety, with lavender oil, four trials',
  'woelk-2010-silexan-lorazepam': 'Anxiety, lavender oil against a sedative',
  'seifritz-2019-silexan-sleep': 'Sleep in anxious people, with lavender oil',
  'heger-mahn-2014-silexan-pill,doroshyenko-2013-silexan-enzymes': 'Other medicines, with lavender oil',
  'heuberger-2004-linalool-skin': 'Blood pressure, through the skin',
  'yamada-2023-bcp-smokers': 'Stiff arteries in smokers',
  'peters-2023-cbd-cbg-soreness': 'Sore muscles, in a mixture',
  'rizzello-2018-geraniol-ibs': 'Irritable bowel, without comparison',
  'matthys-2000-terpenes-bronchitis,meister-1999-terpenes-chronic-bronchitis': 'Bronchitis, in a mixture, two trials',
  'michalsen-2024-cineole-cold': 'Colds, without comparison',
  'hatav-2025-pain-prediction': 'Guessing who gets relief from pain',
  'amora-silva-2019-bisabolol-mouthwash': 'Mouthwash after surgery',
  'solovastru-2015-bisabolol-ulcers': 'Leg wounds, in a mixture',
  'andersen-2006-bisabolol-skin': 'Irritated skin, in a cream',
  'gulluni-2018-hemp-oil-brain': 'Mood and pulse, from hemp oil',
}

export interface StudyPaper {
  id: string
  cite: string
  type: string
  /** Someone behind it stood to gain. The page of the paper says who. */
  ties: boolean
}

export interface Study {
  key: string
  /** The finding in full, for where a few words are not enough. */
  text: string
  /** What was asked or seen, in a few words. */
  topic: string
  /** The finding in full, on the page of its terpene. */
  href: string
  outcome: Outcome
  /** "No clear effect", with the one question it is about where the paper asked several. */
  verdict: string
  /** The verdict alone, to count studies that came out the same. */
  label: string
  faint: boolean
  /** One seed each. Null when the paper does not say how many. */
  count: number | null
  of: 'people' | 'studies'
  /** How many of them the verdict is about, where the paper says so: 237 of 4,731 reacted. Null when it is about all. */
  marked: number | null
  /** "52 people". */
  size: string
  mixture: boolean
  subject: Subject
  papers: StudyPaper[]
}

export interface Band {
  id: string
  name: string
  /** Pages with everything on it. Two for pinene of an unknown form. */
  links: { id: string; name: string }[]
  reach: HumanReach
  /** How many papers studied people. */
  inPeople: number
  people: Study[]
  /** Safety findings in animals and the lab. */
  warnings: Study[]
  /** Only measured something in people, such as how much is taken up. That is no result for or against anything. */
  measured: Study[]
  /** "4 in animals", "3 in cells". */
  elsewhere: string[]
  /** Where nobody tested people: the finding that comes closest, which names its species. */
  closest: { text: string; papers: StudyPaper[] } | null
}

export const PINENE_FORMS = ['alpha-pinene', 'beta-pinene']

const toPaper = (paper: Paper): StudyPaper => ({ id: paper.id, cite: shortCite(paper), type: EVIDENCE_LABEL[paper.evidenceLevel], ties: Boolean(paper.interests) })
const countOf = ({ id }: Paper) => TOOK_PART[id] ?? (MORE_COUNTS[id] ? { count: MORE_COUNTS[id], of: 'people' as const } : undefined)

/** Trials cited together add up. Otherwise a review may hold the same people as a report beside it, so the larger counts. */
function sizeOf(cited: Paper[]): Pick<Study, 'count' | 'of' | 'size'> {
  const both = TOGETHER[cited.map(({ id }) => id).join()]
  const counts = cited.flatMap((paper) => countOf(paper) ?? [])
  const people = counts.filter(({ of }) => of === 'people').map(({ count }) => count)
  if (people.length > 0) {
    const trials = cited.every(({ evidenceLevel }) => evidenceLevel === 'rct') && people.length === cited.length
    const count = trials ? people.reduce((sum, one) => sum + one, 0) : Math.max(...people)
    return { count, of: 'people', size: both ?? `${count.toLocaleString('en-US')} people${trials && people.length > 1 ? ` in ${people.length} trials` : ''}` }
  }
  const pooled = counts[0]?.count
  if (pooled) return { count: pooled, of: 'studies', size: `${pooled} pooled studies` }
  return { count: null, of: 'people', size: 'Number of people unknown' }
}

/** Most people in a patch test do not react. A share is only used where it says how many of them the result is about. */
function reactedIn(cited: Paper[], terpene: string): Pick<Study, 'marked'> & { size?: string } {
  const crowd = cited.length === 1 ? CROWDS[cited[0]!.id] : undefined
  const share = typeof crowd?.share === 'number' ? crowd.share : crowd?.share?.[terpene]
  if (!crowd?.n || !share) return { marked: null }
  return { marked: markedIn(crowd, terpene), size: `${share}% of ${crowd.n.toLocaleString('en-US')} ${crowd.who ?? 'people'} ${crowd.did}` }
}

/** `index` counts from the top of the terpene's page, where every finding has its own anchor. */
function toStudy({ terpene, finding, index }: { terpene: string; finding: Finding; index: number }): Study {
  const { text, outcome, effectSize, linkOnly, about, mixture, subject, papers: cited } = finding
  const label = outcomeLabel({ outcome, effectSize, linkOnly })
  return {
    key: `${terpene}-${index}`,
    text,
    topic: TOPIC[cited.map(({ id }) => id).join()] ?? text,
    href: `/terpenes/${terpene}#finding-${index + 1}`,
    outcome,
    verdict: about ? `${label}: ${about}` : label,
    label,
    faint: cited.length === 1 && isFaint(cited[0]!),
    ...(outcome === 'untested' ? { count: 0, of: 'people' as const, size: '', marked: null } : { ...sizeOf(cited), ...reactedIn(cited, terpene) }),
    mixture,
    subject,
    papers: cited.map(toPaper),
  }
}

const IN: [Subject, string][] = [
  ['animals', 'in animals'],
  ['cells', 'in cells'],
  ['chemistry', 'of its chemistry'],
]

function elsewhereOf(findings: Finding[]): string[] {
  return IN.flatMap(([subject, where]) => {
    const ids = new Set(findings.filter((one) => one.subject === subject).flatMap((one) => one.papers.map(({ id }) => id)))
    return ids.size > 0 ? [`${ids.size} ${where}`] : []
  })
}

export function researchFor(ids: string[]): { bands: Band[]; papers: Paper[] } {
  const bands = ids.map((id): Band => {
    // A source that only says "pinene" means one of two terpenes, so both are shown.
    const forms = (id === 'pinene' ? PINENE_FORMS : [id]).flatMap((form) => terpenes.find((terpene) => terpene.id === form) ?? [])
    const found = forms.flatMap((terpene) => findingsFor(terpene, papers).map((finding, index) => ({ terpene: terpene.id, finding, index })))
    const findings = found.map(({ finding }) => finding)
    const shown = found.filter(({ finding: { subject, outcome } }) => subject === 'people' || outcome === 'untested').map(toStudy)
    const people = shown.filter(({ outcome }) => outcome !== 'measured')
    const measured = shown.filter(({ outcome }) => outcome === 'measured')
    const warnings = found.filter(({ finding: { subject, outcome } }) => subject !== 'people' && outcome === 'safety').map(toStudy)
    const reach = humanReach(findings)
    for (const study of people) if (study.outcome === 'untested') study.label = study.verdict = reach === 'none' ? 'Not tested in people' : 'Unproven in people'
    const short = forms.find((terpene) => terpene.short)?.short
    return {
      id,
      name: terpeneLabel(terpenes, id),
      links: forms.map((terpene) => ({ id: terpene.id, name: terpene.name })),
      reach,
      inPeople: new Set(findings.filter(({ subject }) => subject === 'people').flatMap((one) => one.papers.map((paper) => paper.id))).size,
      people,
      warnings,
      measured,
      elsewhere: elsewhereOf(findings),
      closest:
        reach === 'none' && short
          ? { text: short.text, papers: short.paperIds.flatMap((paperId) => papers.filter((paper) => paper.id === paperId)).map(toPaper) }
          : null,
    }
  })
  const cited = new Set([
    ...bands.flatMap(({ people, warnings, measured, closest }) => [
      ...[...people, ...warnings, ...measured].flatMap((study) => study.papers),
      ...(closest?.papers ?? []),
    ]),
  ].map(({ id }) => id))
  return { bands, papers: papers.filter(({ id }) => cited.has(id)) }
}
