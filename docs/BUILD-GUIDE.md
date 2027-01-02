# Build guide

The goal is the most trustworthy and best-looking cannabis research site there is: Leafly's ease of use, with real sources.

## Look
The home page (`src/app/page.tsx`, `src/components/home`) is the reference. Every page must feel like it belongs to it.
- **Every section has its own light, and lime is the thread.** Home, strains, guides and the family tree: the lime lamp. Galaxy and map:
  night, with lime as the glow. Research and methodology: bright paper, with lime as the marker. Terpenes: violet, with a lime molecule.
  Topic pages: a ground of their own each. Compare: the lights of the two strains. A page that opens in the dark puts `data-night`
  on its first element, and the header turns light.
- **Limegreen is light.** On the lime pages the top uses `@include stage($x, $y, $size)`: a lamp in the middle, shade at the edges. Never a flat
  `$limegreen` slab. Content sits on `$trichome`; `$leaf` is for text and for the odd full dark section; `$glow` is the
  small-control colour on a stage. `$pistil` and `$calyx` stay rare.
- **Show, then tell.** Lead with a picture made from data: a bloom, a molecule, a map, a big coloured field. A page must not open
  as a table or a list of text. Every strain has a still in `/blooms/<id>.webp` (440px, transparent): use it wherever a strain is named
  in a list. `StrainCard` + `toCard()` is the way to show a strain.
- **Every picture counts something real.** A measured strain is a closed bloom. With only an order the rings are open, and inside lies
  what a source says it smells like (`public/smells`, at most three); no smell on record leaves the dark middle. A study in people
  shows one figure per person (`public/figures`, numbers in `research/crowds.ts`), a study in rats shows a rat.
- **Colour comes from terpenes** (`terpeneColor(id)`, `inkOn()`): big fields and tints, not only small dots.
- **Type.** Fraunces, black weight, `'SOFT' 100` for display (h1-h3 get it from globals; elsewhere set all four properties
  as in `StrainCard.name`). Go big: section headings `clamp(2.75rem, 6vw, 5.5rem)`. Instrument Sans for everything else.
- **Shape.** Large radius (1.75rem) for art and panels, full pills for controls (`@include pill`), no borders on controls.
  Full-bleed sections alternate with calm ones; vary the layout from section to section.
- **Avoid:** thin hairline tables as the main content, small text blocks floating in empty space, all-caps labels, small labels above
  headings, middle-dot separators, arrows in link text, grids of identical text-only cards, fade-up on every section.
- **Motion** (framer-motion, three.js): one strong moment per page that means something (scroll-linked, drawing in, morphing), plus clear
  answers to pointing and pressing. `useReducedMotion` is respected everywhere, with a complete still version.

## Words
Plain, short, sentence case. No hype, no slang jokes. Name the species: "in mice", "in cells", "in 12 adults".

## Medical rules (hard)
- Findings belong to a terpene or a paper, never to a strain. No "strains for anxiety", no predicted effects, no dosing advice.
- Null and safety findings are shown as prominently as positive ones.
- No factual statement in UI copy unless it is in `data/` with a source.
- A paper has one verdict, from `src/lib/paperResult.ts`. Where a claim is about one outcome of a paper, name the outcome
  ("Found an effect: pain"). `tests/oneVerdict.test.ts` guards this.
- Terpenes are part of the smell, never "the smell": the skunk was traced to sulfur compounds.
- "Most linalool" is not "smells floral". A strain's smell is its own record in the data.
- Weak evidence looks weak where the number is large: `EvidenceChips` beside hero numbers, sample counts in every ranking.
- Show the study type and how the source was checked. "No data" is a normal, designed state.

## Law pages (hard)
- Data rules: `docs/research/LAWS.md`. The status is what the law does to an adult with a small amount, not how strict people think it is.
- Every place has its official page if we found one, its sources, how they were read, and the date. Never "safe to", no advice on buying or on avoiding the police.
- A colour never stands alone: its words are next to it. Colours and words live in `src/lib/laws.ts` only.
- "We found no amount" is not "no fine". Null stays visible as unknown.
- Borders follow the maps of the United Nations. Disputed areas are hatched, and no page takes a side.
- From far away the United States are one country: the first click opens federal law, the states come once it is open.
- Small islands and city states have a finer coast of their own (`public/laws/small.json`). Where the source is damaged, `borders.mjs` repairs it, and what cannot be drawn honestly stays a dot.
- Opening a place is one step in the browser's history. Back, Escape and the close button all lead to the whole map.
- On windows that are taller than wide the words of `/chemistry` stand under the molecules, and the title has the first screen for itself.

## The mixer (`/mix`)
- Rules in `src/lib/mix.ts`, moves in `src/components/mix/game.ts`, the 3D bud in `mixBud.ts`. It scores with `overlap()` like every other page.
- The order of `POURS` is part of every shared link: new terpenes go to the end.
- The bud's colours are shares, not a picture of a real plant, and the page says so.

## Code
- Next.js App Router, React 19, strict TypeScript, SCSS modules with `@use '../styles/tokens' as *`. framer-motion, three/r3f.
- Read data through `src/lib/data.ts`. Pure logic goes in `src/lib/*.ts` with tests in `tests/`.
- Server components by default; `'use client'` only where there is interaction. All facts must be in server-rendered HTML.
- Picking a strain is always `StrainField`. Short names come from `shortName()`, landraces from `plainName()`.
- 3D must leave room for the page: a scene stops drawing when nothing moves, and rests when the device is far too slow
  (`AdaptiveResolution` in `HeroNugget`). Otherwise links wait for the picture.
- 3D and SVG visuals always have the same information available as text. Never more than 3 WebGL canvases on a page.
- WCAG AA contrast, full keyboard use, visible focus, 44px touch targets, works at 360px with no horizontal scroll.
- Limegreen on white fails contrast for text: use `$leaf` for text.

## Working together
- Stay inside the files you own. Need a change elsewhere? Say so in your report.
- One server runs for everyone. Do not start another, do not run `next build`, do not commit.
- JSON files: write to a temp file and move it into place so nobody reads half a file.

## Moving between pages

`template.tsx` files mount a new page on every change, and `PageShift` slides it over the old one. To let something fly
from one page into the next, give the clicked element `data-morph="<name>"` and its counterpart
`data-arrive="<name>"`. The names in use are `bloom` (a strain) and `field` (a coloured panel). Styles are under
"Page changes" in `globals.scss`. The header comes back on scrolling up, so anything sticky uses
`top: var(--header-room)`.
- Look at every page at 360 x 640, 844 x 390, 820 x 1180 and 1100 x 800 too. Words ran into each other there and nowhere else. `e2e/fit.spec.ts` checks the menu and the home page.
- One dot in a picture of people or papers is a "mark". "Seed" only means a seed.
- A strain has one name in all data files. Other names are aliases on its page.
