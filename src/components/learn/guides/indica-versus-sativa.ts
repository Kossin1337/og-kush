import type { Guide } from '../types'

export const indicaVersusSativa: Guide = {
  slug: 'indica-versus-sativa',
  title: 'Indica versus sativa',
  question: 'Do the words on the jar tell you what is inside?',
  answer: [
    {
      text: 'Not reliably. The labels lean on a few terpenes, but they do not mark separate genetic groups, and commercial labels do not consistently match the chemistry.',
      cites: ['watts-2021-labels-genetics', 'smith-2022-phytochemical-diversity'],
    },
  ],
  sections: [
    { heading: 'Try it yourself', blocks: [{ type: 'figure', id: 'label-quiz' }] },
    {
      heading: 'What the genetics show',
      blocks: [
        {
          type: 'text',
          pull: [0, 1],
          items: [
            {
              text: 'Researchers compared the chemistry of 297 samples and the DNA of 137. “Sativa” and “Indica” did not mark genetically distinct groups. The labels did follow a small set of terpenes, and myrcene was the best marker of “Indica”.',
              cites: ['watts-2021-labels-genetics'],
            },
          ],
        },
        { type: 'figure', id: 'explained-share' },
        {
          type: 'list',
          items: [
            {
              text: 'An earlier study of 81 marijuana samples found only a moderate link between reported ancestry and DNA.',
              cites: ['sawler-2015-genetic-structure'],
            },
            {
              text: 'Among 122 dispensary samples of 30 strains, no consistent genetic split matched the labels. Some samples sold under one name were not genetically alike.',
              cites: ['schwabe-2019-strain-reliability'],
            },
            {
              text: 'The other side: in 157 botanical collections, chemical and gene patterns did support two species, sativa and indica. That was about plant collections, not shop labels, and it is still debated.',
              cites: ['hillig-2004-chemotaxonomy'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What the lab tests show',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'In Nevada, 2,662 flower samples were sold under 396 names. Going by their terpenes, they fell into just three chemical types.',
              cites: ['reimann-philipp-2020-nomenclature'],
            },
            {
              text: 'Across six US states, distinct chemical types exist, but commercial labels do not consistently match them. Some labels do lean toward a type: products high in terpinolene were called sativa about twice as often as expected.',
              cites: ['smith-2022-phytochemical-diversity'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What people report',
      blocks: [
        {
          type: 'text',
          pull: [1, 1],
          items: [
            {
              text: 'In a two-week diary study of 101 regular users, “indica-dominant” products were linked to feeling more sluggish. But 78.3% of them already preferred one type for reasons that match industry claims, and products were sorted using Leafly, not lab tests.',
              cites: ['okey-2023-indica-sativa-effects'],
            },
            { note: 'If you expect a product to make you sleepy, that alone can change what you write in a diary. This design cannot separate the two.' },
          ],
        },
      ],
    },
    {
      heading: 'Two claims you will hear',
      blocks: [
        {
          type: 'myth',
          said: 'Indica has myrcene, and myrcene causes couch-lock.',
          found: [
            {
              text: 'A 2021 review repeats this idea, but it found only two human studies, and both used plant oils with less than 25% myrcene.',
              cites: ['surendran-2021-myrcene-review'],
            },
            {
              text: 'In mice, 200 mg/kg lengthened sleep that a barbiturate had already caused.',
              cites: ['do-vale-2002-myrcene'],
            },
          ],
        },
        {
          type: 'myth',
          said: 'The strain name tells you the chemistry instead.',
          found: [
            {
              text: 'Hundreds of names shared three chemical types in one state. The authors say the names give “a false sense of diversity”.',
              cites: ['reimann-philipp-2020-nomenclature'],
            },
            {
              text: 'Plants sold under the same cultivar name also varied widely in terpenes when grown from seed.',
              cites: ['booth-2020-terpene-variation'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What to look at instead',
      blocks: [
        {
          type: 'text',
          pull: [0, 0],
          items: [
            { note: 'Look for the lab report of the batch in front of you. It lists what was measured in that product, which no label word or strain name can do.' },
            {
              text: 'Even then, treat printed numbers as approximate. In 23 Colorado flower samples, measured THC was on average 23% below the lowest value on the label.',
              cites: ['schwabe-2023-inflated-thc'],
            },
          ],
        },
      ],
    },
  ],
  next: ['read-a-terpene-profile', 'what-are-terpenes'],
}
