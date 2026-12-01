# Sky Hop — standalone Basic Launch build

The owner requested a single-game resubmission after the Forkade collection was rejected for quality on 1 December 2026. Nothing in this change submits a game or integrates an SDK.

Run the normal AGENTS generators, then `python tools/build_portal.py`. The default builds both packages. `--target collection` and `--target skyhop` build either independently; `--output` selects an external output folder. Normal `web/` files are never rewritten by either portal builder. The collection ZIP remains byte-identical to main.

The new `portal/crazygames-skyhop.zip` has `index.html` at its root and the MIT licence. Only Sky Hop is registered. No hub, other games, Forge, rewards, gifts, prize machine, Daily, rankings, score transport, external links, login, analytics, service worker or install UI is included. A hash-based CSP disallows connections. Settings and two separate local bests use guarded browser storage.

## First play

- Title and store name are exactly **Sky Hop**. The first screen shows the hero, a dashed echo and the route between islands immediately, with Classic and Time Gaps buttons.
- A mode starts with one click. Each mode's short lesson is skippable; How to play replays it. Time Gaps practice uses the existing gate and rewind physics in an unscored scene. Completion/Skip starts a fresh normal round; its first gate is still scheduled at 15s. Practice does not write a best score.
- Normal Classic and Time Gaps use the canonical simulation. The standalone build replaces only the game renderer's HUD with readable DOM text. The shipped package's classic trace is tested against `fef97408ed3c07a1a208633e16a2b630afb9b002f17bc37f65ac54c9fc117729`.
- Arrow keys and named R/Shift/Space/P controls are independent of letter-key positions. Ctrl/Meta/Alt combinations are ignored; Escape is unbound. Touch buttons are outside the canvas, below it in portrait and beside it in short landscape.
- Mute uses the shared master gain. Pause, focus loss and visibility loss freeze the run. Reduce effects respects the OS setting and remains adjustable. Bests and settings tolerate denied storage.

## Requirements checked on 1 December 2026

| Source | Application |
| --- | --- |
| [Quality](https://docs.crazygames.com/requirements/quality/) | Core mechanic shown immediately; short skippable teaching inside play; named controls, coherent game art and sound. No Escape or browser-close shortcut binding. |
| [Gameplay](https://docs.crazygames.com/requirements/gameplay/) | Readable responsive UI; fixed 60 Hz simulation at 60/144/165 Hz callbacks; no fullscreen button or cross-promotion; original geometric characters; PEGI 12 self-check. |
| [Technical](https://docs.crazygames.com/requirements/technical/) | No SDK: all uncompressed files count toward the 50 MB initial limit (20 MB mobile homepage); also below 250 MB / 1,500 files. Relative root entry; no external requests. |
| [Covers](https://docs.crazygames.com/requirements/game-covers/) | 1920×1080, 800×1200, 800×800 PNGs; only the title appears. Silent 20s H.264 previews at 1920×1080 and 720×1080, cover opening frame, no cursor or promotional text. |

`portal/skyhop-manifest.json` is the authoritative measured byte count. Browser reports record local ready-to-start latency, actual request counts and console errors. These are loopback browser measurements, not a production portal or physical-phone performance claim. WebKit on this Windows host may lack a usable AudioContext; its mute state is verified, while Chromium verifies the actual master gain.

## Store pack and evidence

`C:\Users\Younes\Desktop\shared process\forkade-crazygames-skyhop\` contains the ZIP, three original procedural covers, two 20-second silent previews, short/long descriptions, controls and proof reports. `tools/build_skyhop_covers.py` and `tools/record_skyhop_portal.cjs` reproduce the artwork and footage. Clips stage three seeded first-gate scenes at normal simulation speed and verify all three are crossed through rewind/echo; the recorder and its bot are never bundled.

No new third-party assets are shipped. Artwork is original procedural geometry and the existing MIT Sky Hop renderer; no new licence entry is needed. PEGI 12 self-check: abstract nonviolent climbing, no blood, sexual content, profanity, gambling, purchases, chat or user content. This is a self-check, not an official rating.

Full Launch still needs the SDK lifecycle, platform mute preference and account-linked progress described in `docs/crazygames-sdk.md`. Neither package is submitted by this PR.
