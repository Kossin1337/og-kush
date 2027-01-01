/**
 * Cannabinoid figures that the research notes give in words, next to the one study each strain page is built on.
 * Nothing here is new: tests/strains.test.ts checks every number against the notes in strains.json and lineage.json.
 */

export interface OtherTest {
  of: 'thc' | 'cbd'
  /** `total`: counts the acid as what heat turns it into, like most of our figures. `acid`: the acid alone. */
  counts: 'total' | 'acid' | 'unclear'
  min: number
  max: number
  /** Null when the source does not say. */
  n: number | null
  /** What was tested, read after the amount. */
  what: string
  study: string
  url: string
}

const pmc = (id: string) => `https://pmc.ncbi.nlm.nih.gov/articles/${id}/`

const SHOPS = { study: 'Gilbert and DiVerdi 2018', url: pmc('PMC5798829') }
const TILRAY = { study: 'Baron and others 2018', url: pmc('PMC5968020') }
const SWISS = { study: 'Swiss greenhouse study 2022', url: pmc('PMC9061671') }
const ZAGER = { study: 'Zager and others 2019', url: pmc('PMC6670104') }
const WISHART = { study: 'Chemical Composition of Commercial Cannabis, 2024', url: pmc('PMC11212042') }

const acids = (thca: number, cbda: number): OtherTest[] => [
  { of: 'thc', counts: 'acid', min: thca, max: thca, n: null, what: 'of the dry weight of the flower buds', ...ZAGER },
  { of: 'cbd', counts: 'acid', min: cbda, max: cbda, n: null, what: 'of the dry weight of the flower buds', ...ZAGER },
]
const oneFlower = (thca: number): OtherTest[] => [
  { of: 'thc', counts: 'acid', min: thca, max: thca, n: 1, what: 'in one flower', ...WISHART },
]

export const OTHER_TESTS: Record<string, OtherTest[]> = {
  'og-kush': [
    { of: 'thc', counts: 'total', min: 21.9, max: 21.9, n: 1, what: 'in one shop sample, weighed as bought', ...SHOPS },
    { of: 'thc', counts: 'acid', min: 8.7, max: 8.7, n: 3, what: 'in three greenhouse plants', ...SWISS },
  ],
  'durban-poison': [
    { of: 'thc', counts: 'total', min: 15.1, max: 27.1, n: 2, what: 'in two shop samples, weighed as bought', ...SHOPS },
  ],
  'green-crack': [
    {
      of: 'thc',
      counts: 'total',
      min: 20.3,
      max: 20.3,
      n: null,
      what: 'in greenhouse plants',
      study: 'Richins and others 2018',
      url: pmc('PMC6056047'),
    },
  ],
  'white-widow': [
    { of: 'thc', counts: 'unclear', min: 18.7, max: 18.7, n: null, what: 'in the version a Canadian producer sells', ...TILRAY },
  ],
  afghani: [
    { of: 'thc', counts: 'unclear', min: 15.6, max: 15.6, n: null, what: 'in the version a Canadian producer sells', ...TILRAY },
  ],
  'gorilla-glue-4': [
    {
      of: 'thc',
      counts: 'acid',
      min: 25,
      max: 27,
      n: null,
      what: 'in plants grown for a light trial',
      study: 'Light trial, PMC10857075',
      url: pmc('PMC10857075'),
    },
  ],
  'big-bud': [
    {
      of: 'thc',
      counts: 'unclear',
      min: 25.32,
      max: 25.32,
      n: null,
      what: 'in the breeder’s own lab report',
      study: 'Big Bud Regular Grow Report, Sensi Seeds',
      url: 'https://sensiseeds.com/en/blog/big-bud-regular-grow-report-indoor/',
    },
  ],
  cannatonic: [
    {
      of: 'cbd',
      counts: 'unclear',
      min: 7,
      max: 11,
      n: null,
      what: 'in plants grown for a light trial',
      study: 'Light trial 2023',
      url: pmc('PMC10004775'),
    },
  ],
  'sour-diesel': [
    { of: 'thc', counts: 'acid', min: 11.3, max: 11.3, n: null, what: 'of the dry weight of the flower buds', ...ZAGER },
  ],
  'blackberry-kush': acids(13.56, 0.45),
  'black-lime': acids(15.02, 0.12),
  'canna-tsu': acids(3.19, 7.76),
  'cherry-chem': acids(16.55, 0.079),
  'valley-fire': acids(13.89, 0.037),
  'mama-thai': acids(5.91, 0.016),
  terple: acids(13.72, 0.067),
  'white-cookies': acids(26.33, 0.088),
  'alien-dawg': oneFlower(16.2),
  'tangerine-dream': oneFlower(13.3),
  'sensi-star': oneFlower(16.2),
  gabriola: oneFlower(13.3),
}

/** A ratio of CBD to THC that somebody reported, without amounts we could show. */
export interface ReportedRatio {
  cbd: number
  /** To one part THC. "About" when the source says so. */
  about: boolean
  /** Who says so, read after "Reported". */
  by: string
  study: string
  url: string
}

export const REPORTED_RATIOS: Record<string, ReportedRatio> = {
  acdc: {
    cbd: 20,
    about: true,
    by: 'by High Times, a magazine. We have no lab result.',
    study: 'High Times on William Courtney',
    url: 'https://hightimes.com/culture/people/higher-profile-dr-william-courtney/',
  },
  harlequin: {
    cbd: 2.2,
    about: false,
    by: 'for one Harlequin in a 2018 paper. Others may differ.',
    study: 'Lewis, Russo and Smith 2018',
    url: 'https://www.thieme-connect.com/products/ejournals/html/10.1055/s-0043-122240',
  },
}

/** "about 20 to 1" */
export const ratioText = ({ cbd, about }: ReportedRatio): string => `${about ? 'about ' : ''}${cbd} to 1`
