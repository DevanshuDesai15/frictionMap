# HowItWorks

`HowItWorks` is an animated walkthrough of the four FrictionMap steps: Prepare, Navigate, Resolve and Contribute. An isometric SVG diorama (a small sage map model) shows the route: a pin glides between four stations, the travelled stretch fills in forest green, and the current station is highlighted amber. Each station has a landmark: a document stack (Prepare), a signpost and a traffic cone marking friction (Navigate), an official building with a forest roof beside a community house with a dashed speech bubble (Resolve), and a notice board of notes (Contribute). The current step is also highlighted in the step list, and each step has a short caption and a small example scene. It's a `'use client'` component with an optional initialStep prop and no new dependencies. Animation is CSS transitions only.

## Homepage integration

Integrated in the homepage's existing `#how-it-works` section in `app/page.tsx`, after the hero and before `#processes`. It replaces the static four-card `features` grid. The hero's "See how it works ↓" link and the header's "How it works" link already point to that anchor.

```tsx
import HowItWorks from '@/components/how-it-works';

<section id="how-it-works" className={s.how}>
  <HowItWorks />
</section>
```

The component renders its own eyebrow and `<h2>`. When you swap it in, drop the section's current `sectionIntro` heading so the page doesn't show two headings. Once the grid is removed, the `features` array and the `.features`, `.feature`, `.featureTop`, `.featureHint` and `.orange`/`.blue`/`.purple` rules in `home.module.css` will be unused.

## Illustration

The diorama is plain SVG drawn by a few helpers in `how-it-works.tsx`. There are no images and no dependencies, and it renders on the server.

- `iso([x, y, z])` is a 2:1 isometric projection: +x runs down-right, +y down-left and +z up, at 16px per map tile.
- `Box` draws the three faces a viewer sees, each in its own tone (top lightest, right face darkest).
- `Roof` draws a gable roof, and `Tree` a lollipop tree.
- The route is a loop road on an 8×7-tile slab. The four stations sit on its corners (`STATIONS`), so the pin always travels along a straight stretch of road, and the green "travelled" line grows by the road distance between stations (`TRAVELLED`).
- To move or add a landmark, change its map coordinates. Solid objects are sorted back to front by their `x + y` depth key, so overlaps come out in the right order; the slab, road and stations are drawn first.
- Motion is short on purpose: the pin and travelled line take 0.35s and the panel fade 0.22s.
- The SVG is `aria-hidden`: the step list and panels carry all of the meaning. The official/community distinction in the drawing (forest roof vs amber roof with a dashed bubble) only echoes the labelled cards in the Resolve panel.

## Behaviour

- **Autoplay:** after the visitor presses Play, it advances every 3.8 seconds and stops on the last step. It doesn't loop, and nothing moves in the background afterwards. **Pause** stops it. **Play** resumes, and if you're on the last step it starts again from step 1.
- **User control wins:** clicking or keyboarding to a step pauses autoplay.
- **Reduced motion:** playback starts paused, and all transitions and the panel fade are turned off. What's left is a static version: the numbered step list (with every caption visible above 560px), plus the selected step's panel, which repeats that step's caption.
- **Server render / no JS:** it renders paused on step 1, and all four captions are readable in the step list.
- **Keyboard:** it follows the ARIA tabs pattern. Tab moves into the step list, the arrow keys move between steps (wrapping at the ends), and Home and End jump to the first and last step. Each panel is a `tabpanel` linked to its tab. A polite live region announces the step after user-driven changes, and stays silent while autoplaying.
- **Content rules:**
  - Every example scene is labelled **Example**, and a footnote says examples aren't real reports.
  - The Resolve step shows **Official guidance** (solid forest edge, "Source-linked") next to **Community experience** (dashed amber edge, "Example", "Self-reported"). The distinction is spelled out in text, not shown only by colour.
  - It contains no numbers or statistics, and a test enforces this.
- **Layout:**
  - **Above 860px:** step list beside the illustration.
  - **860px and below:** the list becomes a 2×2 grid above the illustration.
  - **560px and below:** the steps become a compact row of four numbered chips with names only, so the selected panel stays close to the controls. The panel shows each step's caption.
- **No scroll hijacking:** it never scrolls or moves focus by itself.

## Tests

`tests/how-it-works.test.tsx` runs as part of `npm test`. It covers step order, keyboard mapping, tab/panel ARIA wiring, the static server render, the Example and official/community labels, and the absence of numbers.
