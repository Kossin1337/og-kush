# Build guide

The goal is the most trustworthy and best-looking cannabis research site there is: Leafly's ease of use, with real sources.

## Look
- Limegreen (`$limegreen`) is a field colour, not an accent on black. Page tops sit on it. Reading surfaces are `$trichome`.
- `$leaf` is text and dark sections. `$mist` is the quiet tint. `$pistil` and `$calyx` are rare accents.
- Display face: Anybody, wide and heavy (`h1`-`h3` get it from globals). Body: Instrument Sans.
- Avoid: glow on black, identical rounded cards in grids, gradient washes, all-caps labels, small labels above headings,
  middle-dot separators, arrows in link text, numbered markers unless the content is a real sequence, fade-up on every section.
- Motion (framer-motion) answers an action or explains a change. One orchestrated moment per page at most.
  `useReducedMotion` is respected everywhere.

## Words
Plain, short, sentence case. No hype, no slang jokes. Name the species: "in mice", "in cells", "in 12 adults".

## Medical rules (hard)
- Findings belong to a terpene or a paper, never to a strain. No "strains for anxiety", no predicted effects, no dosing advice.
- Null and safety findings are shown as prominently as positive ones.
- No factual statement in UI copy unless it is in `data/` with a source.
- Show the study type and how the source was checked. "No data" is a normal, designed state.

## Code
- Next.js App Router, React 19, strict TypeScript, SCSS modules with `@use '../styles/tokens' as *`. framer-motion, three/r3f.
- Read data through `src/lib/data.ts`. Pure logic goes in `src/lib/*.ts` with tests in `tests/`.
- Server components by default; `'use client'` only where there is interaction. All facts must be in server-rendered HTML.
- 3D and SVG visuals always have the same information available as text. Never more than 3 WebGL canvases on a page.
- WCAG AA contrast, full keyboard use, visible focus, 44px touch targets, works at 360px with no horizontal scroll.
- Limegreen on white fails contrast for text: use `$leaf` for text.

## Working together
- Stay inside the files you own. Need a change elsewhere? Say so in your report.
- One dev server runs at http://localhost:3111 for everyone. Do not start another, do not run `next build`, do not commit.
- JSON files: write to a temp file and move it into place so nobody reads half a file.
