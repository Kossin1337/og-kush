import type { EvidenceLevel, Paper, Verification } from '@/lib/types'

interface StudyType {
  what: string
  can: string
  cannot: string
}

/** What each kind of study can and cannot tell a reader. */
export const STUDY_TYPES: Record<EvidenceLevel, StudyType> = {
  'systematic-review': {
    what: 'Collects every study that fits rules set in advance, sometimes pooling the numbers.',
    can: 'Show whether separate studies point the same way.',
    cannot: 'Be better than the studies it collected. If those were in animals, so is the answer.',
  },
  rct: {
    what: 'People receive the substance or a comparison such as placebo, usually without knowing which.',
    can: 'Show that the substance itself caused a difference in the people tested.',
    cannot: 'Settle the matter alone when it is small, or speak for other doses, products or people.',
  },
  observational: {
    what: 'Records what people already do, or what happens to them, without assigning anything.',
    can: 'Show that two things occur together in real life.',
    cannot: 'Show that one caused the other. Expectations and habits can produce the same pattern.',
  },
  uncontrolled: {
    what: 'Everyone got the substance. Nobody got a placebo or nothing, so people are compared with themselves before and after, or at another dose.',
    can: 'Show what happened in these people, and measure how much of a substance reaches the blood, tissue or milk.',
    cannot: 'Rule out that time, expectation or chance made the difference.',
  },
  'reaction-test': {
    what: 'People smell something or have it on their skin, and their response is recorded.',
    can: 'Show how the people tested reacted at that moment.',
    cannot: 'Show what happens when a product is used for weeks, or speak for people who were not tested.',
  },
  'case-report': {
    what: 'Describes what happened to one person or a few.',
    can: 'Raise a warning that deserves a proper study.',
    cannot: 'Show how often it happens, or prove what caused it.',
  },
  review: {
    what: 'An expert reading of a field. The author decides which papers to include.',
    can: 'Explain an idea and map out what has been studied.',
    cannot: 'Prove the idea. The choice of papers can lean toward one view.',
  },
  animal: {
    what: 'Tests in live animals, mostly mice and rats.',
    can: 'Show an effect in a living body and hint at how it works.',
    cannot: 'Show that the same dose does the same in people. Many animal results do not carry over.',
  },
  'in-vitro': {
    what: 'Tests on cells, receptors or microbes outside a living body.',
    can: 'Show that a substance is able to act on a target.',
    cannot: 'Show that enough of it reaches that target in a person, or that anyone would notice.',
  },
  chemistry: {
    what: 'Measures which substances are present, or what forms when they are heated.',
    can: 'Show what was in the samples that were tested.',
    cannot: 'Show any effect on health, or what is in a different sample.',
  },
}

/** For papers whose `design` in the data makes the standard text above wrong. */
export const DESIGN_TYPES: Record<NonNullable<Paper['design']>, StudyType> = {
  open: {
    what: 'Chance decided who was in which group, but everyone knew their own. Nobody got a placebo.',
    can: 'Show that the groups came to differ because of what they were given.',
    cannot: 'Separate what the substance did from what people expected of it.',
  },
}

export const studyTypeOf = ({ design, evidenceLevel }: Pick<Paper, 'design' | 'evidenceLevel'>): StudyType =>
  design ? DESIGN_TYPES[design] : STUDY_TYPES[evidenceLevel]

/** Longer wording than VERIFICATION_LABEL, for places with room to explain. */
export const VERIFICATION_NOTE: Record<Verification, { title: string; text: string }> = {
  'full-text': {
    title: 'Read in full',
    text: 'We read the text of the whole paper and compared what we say with it. We did not open extra files that come with it.',
  },
  abstract: {
    title: 'Abstract read',
    text: 'We read the summary the authors published, not the methods or the full results.',
  },
  'search-snippet': {
    title: 'Seen in a search excerpt',
    text: 'We have only seen passages of this paper in search results. Read the original before you rely on a number.',
  },
  dataset: { title: 'Computed from a dataset', text: 'We calculated this from data the authors published.' },
}

export const VERIFICATION_ORDER: Verification[] = ['full-text', 'dataset', 'abstract', 'search-snippet']

/** Study vocabulary that turns up in findings. Method words only, so nothing here is a health claim. */
const GLOSSARY: { pattern: RegExp; term: string; meaning: string }[] = [
  { pattern: /placebo/i, term: 'Placebo', meaning: 'A look-alike without the active substance, used as the comparison.' },
  { pattern: /double-blind/i, term: 'Double-blind', meaning: 'Neither the people taking part nor the staff knew who got what.' },
  { pattern: /randomi[sz]ed/i, term: 'Randomized', meaning: 'Chance decided who got what, which keeps the groups comparable.' },
  { pattern: /crossover/i, term: 'Crossover', meaning: 'Each person tried every condition at different times and served as their own comparison.' },
  { pattern: /\bPRISMA\b/, term: 'PRISMA', meaning: 'A checklist for reporting how a systematic review was done.' },
  { pattern: /meta-analysis|\bpool(ed|ing)\b/i, term: 'Pooling (meta-analysis)', meaning: 'Combining the numbers of several studies into one estimate.' },
  { pattern: /rate ratio/i, term: 'Rate ratio', meaning: 'How much more often something happened in one group. 1 means no difference.' },
  { pattern: /Hedges' g/i, term: "Hedges' g", meaning: 'The size of a difference, measured against how much people vary. 0 means no difference.' },
  { pattern: /\b95% CI\b/, term: '95% CI', meaning: 'A range of values that fit the data. If it includes “no difference”, the result is uncertain.' },
  { pattern: /\bP ?[=<]/i, term: 'P value', meaning: 'How surprising a result this large would be if there were no real difference. Below 0.05 is the usual cut-off, not proof.' },
  { pattern: /risk of bias/i, term: 'Risk of bias', meaning: 'Ways a study was set up that could push its result in one direction.' },
  { pattern: /heterogeneous/i, term: 'Heterogeneous', meaning: 'The studies differed so much that one average may mislead.' },
  { pattern: /power calculation/i, term: 'Power calculation', meaning: 'Working out in advance how many people a study needs to spot an effect.' },
  { pattern: /\bKi\b/, term: 'Ki', meaning: 'How tightly something binds to a receptor. A smaller number means tighter binding.' },
  { pattern: /\bIC50\b/, term: 'IC50', meaning: 'The concentration that stops half of the activity being measured.' },
  { pattern: /agonist/i, term: 'Agonist', meaning: 'A substance that switches a receptor on.' },
  { pattern: /\bCB[12]\b/, term: 'CB1 and CB2', meaning: 'Cannabinoid receptors. Lab studies test whether a substance binds to them or switches them on.' },
  { pattern: /gavage/i, term: 'Gavage', meaning: 'Giving a measured dose straight into the stomach through a tube.' },
  { pattern: /synerg/i, term: 'Synergy', meaning: 'Two substances together do more than you would get by adding up their separate effects.' },
  { pattern: /anxiogenic/i, term: 'Anxiogenic', meaning: 'Causing anxiety, or anxiety-like behaviour in animals.' },
  { pattern: /limit of quantification|\bLOQ\b/i, term: 'Limit of quantification', meaning: 'The smallest amount a lab can measure reliably.' },
]

export const glossaryFor = (text: string) => GLOSSARY.filter(({ pattern }) => pattern.test(text))
