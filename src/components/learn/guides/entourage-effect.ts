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
      heading: 'The case for',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'In people: 15 mg of vaporized limonene lowered “anxious” and “paranoid” ratings after 30 mg of THC. Only 12 people got that dose, always in their last session, and a standard anxiety scale showed no significant change (p = 0.08).',
              cites: ['spindle-2024-limonene-thc'],
            },
            {
              text: 'In mice: humulene, geraniol, linalool and beta-pinene produced cannabinoid-like behaviour, and their effects added to those of a synthetic cannabinoid. THC itself was not the partner tested.',
              cites: ['lavigne-2021-cannabimimetic'],
            },
            {
              text: 'In frog egg cells: 16 terpenes activated the CB1 receptor, and some mixtures with THC did more than the sum of their parts. Four of the authors work for a medical cannabis company.',
              cites: ['raz-2023-cb1-synergy'],
            },
            {
              text: 'The same lab later reported synergy between THC and several terpenes, in the same kind of cells. We found no independent team that has repeated it.',
              cites: ['raz-2026-cb1-cb2-synergy'],
            },
          ],
        },
      ],
    },
    {
      heading: 'The case against',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'In people: alpha-pinene at 0.5, 5 or 15 mg did not reduce the memory impairment caused by 30 mg of THC in 19 healthy adults.',
              cites: ['pinene-thc-2025-memory'],
            },
            {
              text: 'In rats trained to recognize THC: linalool, limonene and humulene did not make THC more potent. Humulene made it less potent.',
              cites: ['carey-2024-terpenes-thc-rats'],
            },
            {
              text: 'In cells: two labs found that common cannabis terpenes did not change how THC acts at the CB1 and CB2 receptors.',
              cites: ['santiago-2019-absence-entourage', 'finlay-2020-no-entourage'],
            },
            {
              text: 'In cells: seven terpenes did not change how THC acts on two other targets, the TRPA1 and TRPV1 channels.',
              cites: ['heblinski-2020-trp'],
            },
            {
              text: 'In cultured nerve cells: four of five terpenes had no notable effect on CB1 signalling.',
              cites: ['dvorakova-2022-neurons'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Results that go both ways',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'In rats, a high dose of alpha-pinene made the effect of THC on attention worse, while lower doses eased some of it. Limonene eased it only at the lower THC dose.',
              cites: ['moore-2026-pinene-limonene-attention'],
            },
            {
              text: 'In mice with nerve pain, terpene blends extracted from cannabis eased pain, but myrcene alone also did. Blocking an adenosine receptor stopped the effect of the blends.',
              cites: ['schwarz-2025-terpene-blends'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What about CBD?',
      blocks: [
        {
          type: 'text',
          pull: [0, 1],
          items: [
            {
              text: 'The idea is often stretched to CBD softening THC. Pooled studies of healthy people found no consistent evidence for that, and adding CBD did not protect drivers in an on-road test.',
              cites: ['hindley-2020-thc-symptoms', 'arkell-2020-driving'],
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
