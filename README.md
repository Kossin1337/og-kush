# OG Kush

A cannabis research site: strains, terpenes, their history, and the studies behind every claim. It does not sell cannabis and gives no medical advice.

Built with Next.js (App Router), React, TypeScript, SCSS modules, framer-motion and three.js.

## Run it

```bash
yarn
yarn dev
```

For a production build, set the public address first. Page links, the sitemap and share images depend on it.

```bash
NEXT_PUBLIC_SITE_URL=https://example.com yarn build
yarn start
```

## Check it

```bash
yarn test        # data rules and logic
yarn typecheck
yarn lint
yarn build && yarn e2e   # browser and accessibility tests, desktop and phone
```

## Where things are

| Path | What it holds |
|---|---|
| `data/*.json` | Everything the pages show: strains, terpenes, papers, lineage, timeline, molecule structures |
| `docs/research/DATA-CONTRACT.md` | The rules each data file must follow |
| `docs/research/` | Research notes, and the fact-checks with source links |
| `docs/BUILD-GUIDE.md` | Design, wording and medical rules |
| `scripts/blooms/` | Draws the pictures in `public/` from the 3D scenes: strain blooms, the bud and the galaxy |
| `scripts/molecules/` | Builds `data/molecules.json` from the terpenes' chemical structures |

## Changing the data

1. Every fact needs a source, and `null` is better than a guess.
2. Set `verification` honestly: `search-snippet` until someone has opened the source.
3. Never turn a terpene profile into an expected effect.
4. If you add a terpene, rerun `scripts/molecules/build.py`.
5. If a strain's terpenes change, redraw its pictures with `yarn dev` running:

   ```bash
   node scripts/blooms/render.mjs http://localhost:3000 og-kush   # leave out the id to draw all
   node scripts/blooms/atlas.mjs http://localhost:3000
   node scripts/blooms/galaxy-still.mjs http://localhost:3000
   node scripts/blooms/smells.mjs    # after a new smell in the data: its object goes in src/components/three/smells
   node scripts/laws/borders.mjs …   # after a change in data/laws.json: the map picture shows its colours. What it needs stands at its top
   node scripts/molecules/stills.cjs http://localhost:3000   # after a change in the chemistry scene, with the site running
   node scripts/blooms/figures.mjs   # after a new paper in people: its numbers go in src/components/research/crowds.ts
   ```

   Then delete `.next/cache/images` and `.next/dev/cache/images`, which keep old versions.
6. A new human trial also needs its head count in `src/components/home/trials.ts`.
7. Run `yarn test`. It rejects entries that break the contract. If it says that the galaxy layout changed, run `yarn test -u` and look at the galaxy.
