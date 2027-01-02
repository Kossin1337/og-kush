import { normaliseText } from './paperFilters'

/**
 * What people ask that this site has no page for. Saying so is an answer: "nothing found" can be read as "no problem".
 * The texts state no facts about health, only what we hold and whom to ask.
 */
export interface Gap {
  asks: RegExp
  text: string
  /** The closest thing we do have. */
  instead?: { title: string; href: string }
  /** True when no paper in the library is about it. A test checks that. */
  none?: true
}

const LAW = 'This is not legal advice. Laws change, so check the official page we link for the place you mean.'
const LAWS = { title: 'Where is cannabis legal?', href: '/laws' }
const SAFETY = { title: 'Side effects and risks', href: '/learn/safety-signals' }
const ALL_TOPICS = { title: 'The questions we cover', href: '/research#topics' }
const nothingOn = (about: string) => `We hold no study on ${about}. That does not mean it is safe, or that it helps.`

const TOO_MUCH = { title: 'Cannabis and taking too much', href: '/research/about/too-much' }
const OTHER_MEDICINES = { title: 'Cannabis and other medicines', href: '/research/about/other-medicines' }
const notWith = (medicines: string) => `We hold no study on cannabis with ${medicines}. That does not mean they are safe together. Ask a doctor or pharmacist.`

/** Medicines people name in a search, as long as no paper in the library is about them together with cannabis. */
const MEDICINES: [asks: RegExp, name: string][] = [
  [/\b((blood|high) pressure (med\w*|pills?|tablets?|drugs?)|antihypertensives?|beta ?blockers?|amlodipine|lisinopril|ramipril|metoprolol|bisoprolol|losartan)\b/, 'blood pressure medicines'],
  [/\b(statins?|atorvastatin|simvastatin|rosuvastatin)\b/, 'statins'],
  [/\b(paracetamol|acetaminophen|tylenol|ibuprofen|advil|nsaids?|naproxen|aspirin)\b/, 'painkillers such as paracetamol or ibuprofen'],
  [/\b(birth control|contracepti\w*)\b/, 'contraceptives'],
  [/\b(insulin|metformin|ozempic|semaglutide)\b/, 'diabetes medicines'],
  [/\b(antibiotics?|amoxicillin|penicillin)\b/, 'antibiotics'],
  [/\b(antihistamines?|benadryl|cetirizine|loratadine)\b/, 'allergy medicines'],
  [/\blithium\b/, 'lithium'],
  [/\b(ritalin|adderall|methylphenidate|concerta|vyvanse)\b/, 'ADHD medicines'],
  [/\b(viagra|sildenafil|cialis|tadalafil)\b/, 'erection medicines'],
  [/\b(xarelto|rivaroxaban|eliquis|apixaban|plavix|clopidogrel|heparin)\b/, 'this blood thinner'],
]

/** Conditions people name, as long as no paper in the library is about them. */
const CONDITIONS: [asks: RegExp, name: string][] = [
  [/\b(tinnitus|ringing in my ears?)\b/, 'tinnitus'],
  [/\brestless legs?\b/, 'restless legs'],
  [/\b(snor(e|es|ing)|sleep apn(o)?ea|apn(o)?ea)\b/, 'snoring or sleep apnoea'],
  [/\bkidney (disease|failure)\b/, 'kidney disease'],
  [/\b(hair loss|bald\w*|losing (my )?hair)\b/, 'hair loss'],
  [/\b(herpes|cold sores?)\b/, 'herpes'],
  [/\bhiccups?\b/, 'hiccups'],
  [/\bgout\b/, 'gout'],
  [/\blupus\b/, 'lupus'],
  [/\blyme\b/, 'Lyme disease'],
  [/\bacne\b/, 'acne'],
]

export const GAPS: Gap[] = [
  ...MEDICINES.map(([asks, name]): Gap => ({ asks, text: notWith(name), instead: OTHER_MEDICINES, none: true })),
  ...CONDITIONS.map(([asks, name]): Gap => ({ asks, text: nothingOn(name), instead: ALL_TOPICS, none: true })),
  {
    asks: /\b(thyroid (med\w*|pills?)|levothyroxine)\b/,
    text: 'We hold one study on older people who had medical cannabis and a thyroid medicine, and it could be read only in part on this. Ask a doctor or pharmacist before you combine them.',
    instead: OTHER_MEDICINES,
  },
  {
    asks: /\b(antipsychotics?|olanzapine|quetiapine|seroquel|risperidone|clozapine)\b/,
    text: 'Trials gave CBD to people who also took medicines for psychosis, but we hold none that measured whether one changes the other. Ask a doctor or pharmacist.',
    instead: OTHER_MEDICINES,
  },
  {
    asks: /\b(xanax|alprazolam|valium|diazepam|ativan|lorazepam|klonopin|clonazepam|benzos?|benzodiazepines?|ambien|zolpidem|sleeping pills?)\b/,
    text: 'Of calming medicines and sleeping pills, we hold studies in people only on clobazam, with CBD. Ask a doctor or pharmacist about yours.',
    instead: OTHER_MEDICINES,
  },
  {
    asks: /\b(greening out|green(ed)? out|overdos\w*|whit(ey|eying)|too high|too much (weed|thc|cannabis)|poison(ed|ing)|emergency)\b/,
    text: 'If someone is unwell, call your local emergency number or poison centre. Our page tells what studies found, not what to do.',
    instead: TOO_MUCH,
  },
  {
    asks: /\b(dogs?|cats?|pets?|pupp(y|ies)|kittens?|horses?|vets?)\b/,
    text: 'If an animal has eaten cannabis, call a vet. Our page tells what studies found in dogs and cats.',
    instead: { title: 'Cannabis and dogs and cats', href: '/research/about/pets' },
  },
  {
    asks: /\b(drug (test|screen)\w*|(urine|hair|saliva) test\w*|stays? in (your |my |the )?(system|body|blood|urine|hair|saliva)|(fail|pass|clean for)\w* (a|the|my|your) (\w+ )?test|(in|from) (my |your |the )?(urine|pee)|detox)\b/,
    text: 'We have no page on drug tests or on how long cannabis can be found in the body.',
    instead: { title: 'How long it affects driving', href: '/research/about/driving' },
  },
  {
    asks: /\b(how long\b.*\b(high|stoned|wear off|last)|wears? off|sober up)\b/,
    text: 'We have no page on how long a high lasts. One trial shows for how many hours people felt THC that was eaten or inhaled.',
    instead: TOO_MUCH,
  },
  {
    asks: /\b(edibles?|gummy|gummies|brownies?|space cakes?)\b/,
    text: 'If a child has swallowed an edible, call your local emergency number or poison centre. One trial shows when people felt THC that was eaten or inhaled.',
    instead: TOO_MUCH,
  },
  {
    asks: /\b(dos(e|es|age|ing)|microdos\w*|how (much|many) (\w+ )?(should|can|do|to|is)|how many mg)\b/,
    text: 'We do not say how much to take. Ask a doctor or pharmacist, above all if you take other medicines.',
    instead: SAFETY,
  },
  { asks: /\b(buy|dispensar\w*|shops?|weed delivery|prices?|cheap)\b/, text: 'We do not sell cannabis, and we do not list shops.', instead: { title: 'All strains', href: '/strains' } },
  { asks: /\b(legal\w*|illegal|laws?|police|arrest\w*|fly with|jail|prison|decriminali[sz]ed)\b/, text: LAW, instead: LAWS },
  { asks: /\b(how to grow|growing (weed|cannabis)|grow (weed|cannabis|my|your)|germinat\w*|hydroponic\w*|fertili[sz]er)\b/, text: 'We have no page on growing.', instead: { title: 'Where strains come from', href: '/history' } },
  { asks: /\b(strongest|most potent|(most|highest|high|higher|strong|stronger|max\w*) (\w+ ){0,2}thc|thc (\w+ )?(strongest|highest)|thc (rich|heavy))\b/, text: 'We do not rank strains by strength. THC differs from sample to sample, also under one name.', instead: { title: 'Strains by tested THC', href: '/strains?sort=thc' } },
  { asks: /\b(covid\w*|corona(virus)?|flu)\b/, text: nothingOn('infections such as covid'), none: true },
  {
    asks: /\bkidney stones?\b/,
    text: 'We hold no study on cannabis and kidney stones. Two trials we hold tested a medicine of six terpenes after shock waves, and they disagree.',
    instead: { title: 'The terpene camphene', href: '/terpenes/camphene' },
  },
]

/** What we have to admit about a question, if anything. */
export function gapIn(query: string): Gap | undefined {
  const text = normaliseText(query)
  return GAPS.find(({ asks }) => asks.test(text))
}
