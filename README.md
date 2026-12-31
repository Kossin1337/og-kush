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
| `scripts/molecules/` | Builds `data/molecules.json` from the terpenes' chemical structures |

## Changing the data

1. Every fact needs a source, and `null` is better than a guess.
2. Set `verification` honestly: `search-snippet` until someone has opened the source.
3. Never turn a terpene profile into an expected effect.
4. If you add a terpene, rerun `scripts/molecules/build.py`.
5. Run `yarn test`. It rejects entries that break the contract.
