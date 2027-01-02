import type { Guide } from '../types'

export const entourageEffect: Guide = {
  slug: 'entourage-effect',
  title: 'The entourage effect',
  question: 'Do terpenes change what THC does?',
  answer: [
    {
      text: 'It is unproven. In people, one small study found that limonene lowered ratings of THC anxiety, and another found that alpha-pinene did not protect memory from THC.',
      cites: ['spindle-2024-limonene-thc', 'pinene-thc-2025-memory'],
    },
  ],
  sections: [
    {
      heading: 'Where the idea comes from',
      blocks: [
        {
          type: 'text',
          pull: [0, 1],
          items: [
            {
              text: 'A 2011 review argued that terpenes may work together with cannabinoids, and proposed ways to test it. It spoke of synergy “if proven”.',
              cites: ['russo-2011-taming-thc'],
            },
            { note: 'So the idea began as a hypothesis. The fair question is what happened when people tested it.' },
          ],
        },
      ],
    },
    { heading: 'What the tests found', blocks: [{ type: 'figure', id: 'entourage-ledger' }] },
    {
      heading: 'What about CBD?',
      blocks: [
        {
          type: 'text',
          pull: [0, 1],
          items: [
            {
              text: 'The idea is often stretched to CBD softening THC. Pooled studies of healthy people found no consistent evidence for that, though most of them gave THC into a vein. Adding CBD did not protect drivers in an on-road test.',
              cites: ['hindley-2020-thc-symptoms', 'arkell-2020-driving'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Whole plant or pure compound?',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'Cannabis users could hardly tell whole marijuana from pure THC of the same strength, eaten or smoked.',
              cites: ['wachtel-2002-thc-vs-marijuana'],
            },
            {
              text: 'In 243 people with advanced cancer, neither a cannabis extract nor THC raised appetite more than placebo.',
              cites: ['strasser-2006-cancer-appetite'],
            },
            {
              text: 'In children with autism, a whole plant extract did better than placebo on one of two main measures. It did not clearly differ from purified CBD and THC.',
              cites: ['aran-2021-autism'],
            },
            {
              text: 'In a migraine trial, THC eased more attacks than placebo, and the cannabis held no terpenes.',
              cites: ['schuster-2026-acute-migraine'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What the reviewers conclude',
      blocks: [
        {
          type: 'list',
          items: [
            { text: 'One review says that terpenes enhancing cannabinoids “remains unproven”.', cites: ['andre-2024-entourage-review'] },
            {
              text: 'A review of 24 preclinical studies calls the evidence limited and inconsistent. It did not cover human trials.',
              cites: ['donzelli-2026-entourage-sr'],
            },
            {
              text: 'A critical review of human trials found that some showed no clear entourage effect and others showed worse THC effects. It suggests that expectation may explain what users report.',
              cites: ['cogan-2026-entourage-clinical'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What this means for a product label',
      blocks: [
        {
          type: 'text',
          pull: [0, 0],
          items: [
            {
              text: 'The limonene dose used in that trial is unlikely to be met by ordinary cannabis flower, according to its own authors.',
              cites: ['spindle-2024-limonene-thc'],
            },
            { note: 'A product that promises an entourage effect is promising more than the studies here can support.' },
          ],
        },
      ],
    },
  ],
  next: ['how-solid-is-a-study', 'read-a-terpene-profile'],
}
