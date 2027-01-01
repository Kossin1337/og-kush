import type { Guide } from '../types'

export const readATerpeneProfile: Guide = {
  slug: 'read-a-terpene-profile',
  title: 'How to read a terpene profile',
  question: 'What do the numbers next to a strain really say?',
  answer: [
    { note: 'They say what one lab found in the samples it had. Check the order, the unit, how much samples differed, and what was never measured.' },
    {
      text: 'They do not say what your jar contains: one name can cover quite different flowers.',
      cites: ['booth-2020-terpene-variation', 'smith-2022-phytochemical-diversity'],
    },
  ],
  sections: [
    { heading: 'Read one step by step', blocks: [{ type: 'figure', id: 'profile-reader' }] },
    {
      heading: 'Check the unit before you compare',
      blocks: [
        {
          type: 'list',
          items: [
            { note: 'Milligrams per gram (mg/g) is an amount. Ten milligrams in a gram is one percent by weight.' },
            { note: 'Percent of peak area is a share of the lab signal, not an amount. Do not compare it with mg/g.' },
            { note: 'Micrograms per gram (µg/g) is a thousand times smaller than mg/g. White Widow is recorded in µg/g here, so compare its proportions only.' },
          ],
        },
      ],
    },
    {
      heading: 'A missing terpene is not always absent',
      blocks: [
        {
          type: 'text',
          pull: [0, 1],
          items: [
            {
              text: 'Our White Widow profile comes from a study that measured amounts for only six terpenes. Anything else was simply not counted.',
              cites: ['lee-2023'],
            },
            { note: 'Labs also have a smallest amount they can measure. Below it, a terpene is reported as too low to count, not as zero.' },
          ],
        },
      ],
    },
    {
      heading: 'Check how old it is',
      blocks: [
        {
          type: 'text',
          pull: [0, 0],
          items: [
            {
              text: 'A profile describes the flower on the day it was tested. In one storage study, terpenes in flowers fell clearly within four months at every temperature.',
              cites: ['milay-2020-storage'],
            },
            {
              text: 'They also break down at different rates under heat and UV light, so the proportions shift too.',
              cites: ['raeber-2025-terpene-stability'],
            },
          ],
        },
      ],
    },
    {
      heading: 'An order is not an amount',
      blocks: [
        {
          type: 'text',
          pull: [0, 0],
          items: [
            { note: 'For many strains we only know which terpene ranks first, second and third. Those profiles are drawn as separate steps, because the source gave no amounts.' },
          ],
        },
      ],
    },
    {
      heading: 'A profile is not a prediction',
      blocks: [
        {
          type: 'text',
          pull: [0, 0],
          items: [
            { note: 'We never turn a strain’s terpene profile into an expected effect. Strain pages show the chemistry and stop there.' },
            {
              text: 'When volunteers rated blinded cannabis, a pleasant smell went with pleasant effects. Terpene content did not. At least two of the authors worked with a company that sells terpenes.',
              cites: ['plumb-2022-nose-knows'],
            },
            {
              text: 'A diary study did link some terpene-dominant products to certain feelings. It sorted products by Leafly data, not lab tests, and calls itself preliminary.',
              cites: ['okey-2023-indica-sativa-effects'],
            },
          ],
        },
      ],
    },
  ],
  next: ['indica-versus-sativa', 'entourage-effect'],
}
