# 05 - 3D and animation

Code: `src/components/three/`. No external models, textures or image files.

## Hero bud (`HeroNugget`)
![Hero bud](img/hero-nugget.png)

The bud is grown by rules that follow the plant. Clusters spiral up a stem at the golden angle, and 1,673 pointed, swollen calyxes spiral over the clusters. Serrated sugar leaves, curled orange pistils and 29,000 trichomes (stalk plus round head) grow from them. A fixed seed makes the bud identical on every visit.

Light comes from a small virtual studio with one warm key light and two white rim lights that separate the bud from the lime page. Gaps between calyxes are darkened by occlusion computed once at start-up.

It turns slowly, and dragging spins it with inertia. `prefers-reduced-motion` or `paused` stops the auto-spin; dragging still works. Nothing is drawn off screen or while the bud is still. If frames are slow, resolution steps down to a minimum of 0.75.

## Terpene form (`TerpeneForm`)
![A myrcene-heavy and a mixed profile, both with invented numbers](img/terpene-forms.png)

Terpenes are made in the gland head of a trichome, so the form is one enlarged gland head covered in cells.

| You see | It means |
| --- | --- |
| Colour | Which terpene (`terpeneColors.ts`) |
| Number of cells | Share of the reported terpenes; 260 cells = 100 % |
| Top to bottom | Largest to smallest; band height follows the share |
| Cell length | The same share again, as emphasis; full length from 50 % |
| Two- or three-sided cell | Monoterpene (C10) or sesquiterpene (C15) |

**Order-only data** (`ranked`) looks different on purpose: open rings, the same number and size for every terpene, equal height steps, gaps between bands. Weights are ignored.

All forms on a page share one WebGL context, because browsers allow only a limited number.

## Measured
Headless Chromium, counted from the WebGL calls of one frame, shadow pass included.

| | Triangles | Draw calls | Layout time (Node) |
| --- | --- | --- | --- |
| Bud, full | 1,209,236 | 18 | 120-142 ms |
| Bud, canvas under 480 px wide | 581,126 | 10 | 74-76 ms |
| Terpene form | about 33,000 | 2-3 | not measured |

**These are not frame rates.** The test machine has no GPU and renders in software (1.5 frames per second for the full bud at 900 x 900). Speed on real phones and laptops is untested and should be checked before launch.

## Changing the look
Everything is in `nuggetConfig.ts`: `seed` (another bud), `shape` (outline, clusters, bend), `calyx` (size, plumpness, disorder), `leaves`, `pistils`, `trichomes`, `colors` (including `purpleAmount`), `surface` (frost, occlusion), `light`, `motion`, and `quality` (counts, resolution, shadows). Match reference pictures in this order: `shape.profile`, `colors`, `surface.frost`, pistil count.

## More realism later
| Option | Gain | Cost |
| --- | --- | --- |
| Tune this bud to the reference pictures | Matches the design, stays editable | Still looks slightly modelled up close |
| Scanned bud as glTF | Real shape and colour | Several MB to download; needs a scan and its licence; fine hairs and trichomes scan badly |
| Scan plus these trichomes and pistils | Likely the most realistic | Both of the above, plus fitting work |
| Pre-rendered turntable video or frames | Film quality, light on the GPU | No free rotation or live changes; larger download |
