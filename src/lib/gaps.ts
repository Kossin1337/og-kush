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
  [/\b(thyroid (med\w*|pills?)|levothyroxine)\b/, 'thyroid medicines'],
  [/\blithium\b/, 'lithium'],
  [/\b(ritalin|adderall|methylphenidate|concerta|vyvanse)\b/, 'ADHD medicines'],
  [/\b(antipsychotics?|olanzapine|quetiapine|seroquel|risperidone|clozapine)\b/, 'antipsychotics'],
  [/\b(viagra|sildenafil|cialis|tadalafil)\b/, 'erection medicines'],
  [/\b(xarelto|rivaroxaban|eliquis|apixaban|plavix|clopidogrel|heparin)\b/, 'this blood thinner'],
]

/** Conditions people name, as long as no paper in the library is about them. */
const CONDITIONS: [asks: RegExp, name: string][] = [
  [/\b(tinnitus|ringing in my ears?)\b/, 'tinnitus'],
  [/\brestless legs?\b/, 'restless legs'],
  [/\b(snor(e|es|ing)|sleep apn(o)?ea|apn(o)?ea)\b/, 'snoring or sleep apnoea'],
  [/\bkidney (stones?|disease|failure)\b/, 'kidney disease'],
  [/\b(hair loss|bald\w*|losing (my )?hair)\b/, 'hair loss'],
  [/\b(menopaus\w*|hot flush\w*|hot flash\w*)\b/, 'the menopause'],
  [/\bendometriosis\b/, 'endometriosis'],
  [/\b(crohn\w*|colitis|ibd)\b/, 'inflammatory bowel disease'],
  [/\bhepatitis\b/, 'hepatitis'],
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
    asks: /\b(xanax|alprazolam|valium|diazepam|ativan|lorazepam|klonopin|clonazepam|benzos?|benzodiazepines?|ambien|zolpidem|sleeping pills?)\b/,
    text: 'Of calming medicines and sleeping pills, we hold studies in people only on clobazam, with CBD. Ask a doctor or pharmacist about yours.',
    instead: OTHER_MEDICINES,
  },
  {
    asks: /\b(greening out|green(ed)? out|overdos\w*|whit(ey|eying)|too high|too much (weed|thc|cannabis)|poison(ed|ing)|emergency)\b/,
    text: 'We have no page on taking too much. If someone is unwell, call your local emergency number or poison centre.',
    instead: SAFETY,
    none: true,
  },
  {
    asks: /\b(dogs?|cats?|pets?|pupp(y|ies)|kittens?|horses?|vets?)\b/,
    text: 'We hold no study on pets. If an animal has eaten cannabis, call a vet.',
    none: true,
  },
  {
    asks: /\b(drug (test|screen)\w*|(urine|hair|saliva) test\w*|stays? in (your |my |the )?(system|body|blood|urine|hair|saliva)|(fail|pass|clean for)\w* (a|the|my|your) (\w+ )?test|(in|from) (my |your |the )?(urine|pee)|detox)\b/,
    text: 'We have no page on drug tests or on how long cannabis can be found in the body.',
    instead: { title: 'How long it affects driving', href: '/research/about/driving' },
  },
  {
    asks: /\b(how long\b.*\b(high|stoned|wear off|last)|wears? off|sober up)\b/,
    text: 'We have no page on how long a high lasts.',
    instead: { title: 'How long it affects driving', href: '/research/about/driving' },
  },
  {
    asks: /\b(edibles?|gummy|gummies|brownies?|space cakes?)\b/,
    text: 'We have no page on edibles.',
    instead: { title: 'Smoked or swallowed: how long it affects driving', href: '/research/about/driving' },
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
  { asks: /\b(fertil\w*|infertil\w*|sperm\w*|testosterone|impoten\w*|erectile|sex drive|libido)\b/, text: nothingOn('fertility or sex'), none: true },
  { asks: /\b(alcohol|beer|wine|drunk|hangovers?)\b/, text: nothingOn('cannabis with alcohol'), instead: OTHER_MEDICINES, none: true },
  { asks: /\b(covid\w*|corona(virus)?|flu|common cold)\b/, text: nothingOn('infections such as covid'), none: true },
  { asks: /\bparkinson\w*\b/, text: nothingOn('Parkinson’s disease'), instead: ALL_TOPICS, none: true },
  { asks: /\b(dementia|alzheimer\w*)\b/, text: nothingOn('dementia'), instead: { title: 'Cannabis and memory', href: '/research/about/memory' } },
  { asks: /\bglaucoma\b/, text: nothingOn('glaucoma'), instead: ALL_TOPICS, none: true },
  { asks: /\btourette\w*\b/, text: nothingOn('Tourette syndrome'), instead: ALL_TOPICS, none: true },
  { asks: /\b(fibromyalg\w*)\b/, text: nothingOn('fibromyalgia'), none: true },
  { asks: /\b(diabet\w*|blood sugar)\b/, text: nothingOn('diabetes'), instead: ALL_TOPICS, none: true },
  { asks: /\b(weight (loss|gain)|lose weight|diet|munchies|hungry|hunger|appetite)\b/, text: 'We have no page on weight or appetite.', instead: ALL_TOPICS },
]

/** What we have to admit about a question, if anything. */
export function gapIn(query: string): Gap | undefined {
  const text = normaliseText(query)
  return GAPS.find(({ asks }) => asks.test(text))
}
