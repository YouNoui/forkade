# IAMYNOUI button set: "Glass" (owner approved, Younes, 22 Dec 2026)

Applies to Tikki, breekit, Riskmateria, Nestunio and Forkade, and to any new app. Each app keeps its own colours, fonts and content. Reference pictures in `Desktop/shared process/`:
- `Tikki buttons - Glass or Bold.png` (left pair only)
- `Glass button set - breekit Riskmateria Nestunio Forkade.png`

The sample data in the pictures is invented. Keep each app's real content; take only the style, plus the layout in that app's brief.

## What goes away
Dark outlines (`2px solid ink`) and hard offset shadows (`0 Npx 0 ink`) on buttons, cards, inputs, ticks and tabs. Heavy black-bordered row boxes. Emoji or text symbols used as icons. "More"-style labels.

## Shared values (px)

| Part | Spec |
|---|---|
| Page | app page colour plus two soft washes at the bottom: `radial-gradient(110% 55% at 100% 100%, WASH1, transparent 60%)`, `radial-gradient(90% 50% at 0 88%, WASH2, transparent 60%)` |
| Main button | height 50, radius 25, 16/700 label; fill `MAIN`; `inset 0 1px 0 #ffffff90, inset 0 -6px 12px -6px MAINDEEP, 0 10px 22px -8px GLOW`. One per screen. Pressed: scale .97, outer glow halves. |
| Second button | white; `0 6px 18px -8px SHADE, inset 0 1px 0 #fff, inset 0 0 0 1px #17131c0d` |
| Small button in a row | height 38, radius 19, 14px label, second style, vertically centred |
| Quiet action | text only in `LINK`, 700, 44px tap area |
| Sign out | second style, full width, `#b42318` label and icon, ring `inset 0 0 0 1px #b4231830`. Own row, last on Me. |
| Not ready | `#17131c0a` fill, muted label, no shadow |
| Card | radius 26, `#ffffffd9`, `1px solid #fff`, `0 10px 30px -14px SHADE, inset 0 1px 0 #fff`, blur 20 |
| Row | min-height 62; 40px round icon tile in a soft tint; 15.5/700 label; current value right in muted; one chevron; hairline `#17131c10` |
| Number tile | card, radius 22, 22/800 number over a 12px muted label |
| Two-way switch (breekit Creator/Business) | track `#17131c0d` radius 25; chosen side white pill, `ACCENT` label |
| Tab bar | floating: 16 from sides, 18 from bottom, height 66, radius 33; `#ffffffa8`, `1px solid #ffffffd0`, `blur(22px) saturate(1.6)`, `0 16px 36px -12px SHADE2, inset 0 1px 0 #fff`. Content scrolls behind; pad the page bottom so the last row clears it. |
| Tab | 66×54, radius 27, 22px icon over 11px label, `#5d5568`. Current: white pill, `ACCENT` icon and 800 label. |
| Icons | Lucide, bundled locally, stroke 1.9 (2.3 on current tab). One family per app. |

## Per app

| | MAIN (fill) | Main label | GLOW | ACCENT (current tab, badges) | LINK | WASH1 / WASH2 | Page |
|---|---|---|---|---|---|---|---|
| Tikki | `linear-gradient(125deg in oklch,#ff2e7e,#ff8a2a)` | white | `#ff2e7ea0` | `#d0145f` | `#c2410c` | `#ffe3c4` / `#ffd3e4` | `#faf8fc` |
| breekit | `linear-gradient(160deg,#e6ff6a,#cdf030)` | `#1a1714` | `#b5dc1aa0` | `#e6007a` | `#c8006e` | `#eefbb0` / `#ffd6ea` | `#faf9f7` |
| Riskmateria | `linear-gradient(160deg,#ff9a8a,#fd7560)` | `#1a1714` | `#fd8270a0` | `#0d56ca` | `#0b4bb0` | `#ffe0d9` / `#d9e6fb` | `#f7f9fd` |
| Nestunio | `linear-gradient(160deg,#ffe96a,#fdd835)` | `#1a1714` | `#f3c91aa0` | `#2f54eb` | `#2847c9` | `#fff1b8` / `#dbe3ff` | `#faf8f4` |
| Forkade (dark) | `linear-gradient(160deg,#6cf0ff,#22cfee)` | `#06202a` | `#22e1ff90` | `#22e1ff` | `#22e1ff` | none | `#0b0a10` |

Forkade dark glass: cards and sheets `#ffffff12` with `1px solid #ffffff26`, `inset 0 1px 0 #ffffff30`, blur 24; second buttons `#ffffff14` with `inset 0 0 0 1px #ffffff1f`. In a game: the action (Jump) is the one main button, larger (58 high); Rewind is second; Restart and Skip lesson are quiet links. "More" is replaced by a **Menu** sheet with named rows: Settings, Rankings, Challenges, Locker.

## Must hold in every app
- Text contrast 4.5:1 or better, including on the main button and over the washes.
- Dark mode where the app has one: same shapes, glass `#ffffff14` fill and `#ffffff24` border.
- No `backdrop-filter` support: solid white (light) or solid panel colour (dark).
- Honour reduced-transparency and reduced-motion.
- RTL mirrors bar order and chevrons.
- Tap targets 44px or more.
- Riskmateria wording rules, breekit prices and offer flags, and every app's content are untouched.

## Marblepot (parent side): "Marbles" (owner approved, 22 Dec 2026)

Reference: `Desktop/shared process/Marblepot - marbles look.png`. Shared values above apply, with these changes. Kid screens are not part of this.

| Part | Spec |
|---|---|
| Colours | MAIN `linear-gradient(135deg,#7a52f4,#d6336c)` (corrected 22 Dec so white text keeps 4.5:1), white label, GLOW `#7a52f4a0`; ACCENT and LINK `#5a37cc`; page `#f6f4ff`; WASH1 `#ffe0f6`, WASH2 `#d9f6ea` |
| Header | replaces the black bar: `linear-gradient(135deg,#6a45f0,#7d58f7)` with two soft blooms (`#ff5c8acc` top right, `#4c9bffcc` bottom left), bottom corners radius 38. Logo marble + "Marblepot", two 40px glass circles (bell, lock). On Home: greeting line and a headline with the count ("4 things need you"). First card overlaps the header by about 58px. |
| Marble | a circle with `radial-gradient(circle at 35% 30%, LIGHT, MID 55%, DEEP)`, `inset -5px -7px 12px #0000002e, inset 4px 5px 9px #ffffff70`, a soft white highlight top left, and a coloured drop shadow. Used for: the logo, each child's avatar (their colour, initial in white), the parent avatar on Me (grape), and task progress. |
| Child colours | from the existing kid palette: sun `#ffe9a3/#ffc93c/#e09a00`, sky `#bfdcff/#4c9bff/#1d5fc0`, grass, berry, grape in the same pattern. A child keeps one colour everywhere. |
| Task progress | one 20px marble per task today: filled in the child's colour when done, empty (`#17131c0f`, inset shadow) when not. Above 8 tasks show "5 of 12" text with a single bar instead. Always keep the text line ("1 of 5 tasks · 15 min earned") for screen readers and clarity. |
| Child card | radius 28, `linear-gradient(120deg, CHILD-SOFT, #ffffffd9 70%)`, 54px marble avatar, name 19/800, time left top right in the child's deep colour, marbles row, text line, one chevron |
| Needs-you card | solid white, the asking child's marble, what they did and what they want; main button "Approve N min" and second button "Review all N" side by side |
| Cards on the header | solid `#fff` (not translucent) so the header does not show through |
