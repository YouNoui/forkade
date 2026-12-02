# Demolition Chain Levels v1

A local 20-site puzzle route complements Endless. The single goal is to leave no building blocks above the dashed line. Fixed striped baffles are not targets. Levels cannot enter Daily or Post and award no cores, badges or bonus progress. Existing Endless simulation and the shared engine are unchanged.

## Map, controls and progress

The map shows all 20 sites, completion, unlocked replay and the next discovery at 5/9/13/17. Select a site, optionally enable Assist, then Play. Assist supplies one extra charge and stays fixed for that attempt and its retries. Restart restores the full authored entry state instantly and for free.

Tap a block to place/remove; arrows aim, Space places, Enter detonates. External 44px aim/place buttons are also available. Hold R/Shift, the pointer rewind button, or Space/Enter on the focused rewind button. P pauses. The campaign pauses on window blur/hidden tab; mute uses the existing master gain. Reduce effects removes debris/shake/flash while retaining stable symbols and blast outlines. Landscape keeps the board visible alongside a scrollable control column.

Completion is written only by Save & next / Save & level map / Save & finish, once per sequential level. The guarded local key is forkade-demo-levels-v1 (version 1, completed IDs); invalid/nonsequential values are discarded. Denied storage permits session progress. The skippable help flag is forkade-demo-levels-hint. No new analytics or service is added.

## Simulation and proof

The authored 8×8 sites use fixed seeds and no runtime random draws. Selection, steel damage, rail queues, baffles, beam supports, resource counts, phase and fixed ticks all belong to the snapshot. Effects and committed progress stay outside it. Rewind records actions and active animation, keeping failure/finish rescue available while a result is being read. Simulation advances at 60 Hz independently of display refresh. DOM control labels update only when their displayed state changes: replacing button text every frame can make mobile WebKit drop pointer activation.

Steel (×) needs two small hits; gas (△) triggers a wider radius-2 blast, shown with a dotted outline. A connected dotted rail burns once and sends one blast to its farthest cell (stable cell-index tie break). Striped baffles block blast sightlines, gravity destinations and charge origins. Adjacent double-line beam cells fall as one span only when every cell below the span is empty; any support holds it up. Chapters introduce these at 5, 9, 13 and 17.

Run node tools/solve_demo_levels.cjs. Bounded deterministic search rejects an unproven site; there is no guessed fallback. Each route below is replayed through the animated browser model with real touch/keyboard inputs and compared after every shot. Cell indices are zero-based, row-major; each number is a separate place/detonate action. Independent golden cases cover each material, including blocked gravity and radius-2 previews.

| Level | Site | Seed | Charges | Verified route |
| --- | --- | --- | --- | --- |
| 1 | Single tower | 41001 | 3 | 19, 35 |
| 2 | Wide tower | 48920 | 4 | 27, 52, 50, 45 |
| 3 | Gas-linked tower | 56839 | 2 | 18 |
| 4 | Linked towers | 64758 | 3 | 17, 21 |
| 5 | Steel cap | 72677 | 4 | 27, 44, 51, 45 |
| 6 | Steel feet | 80596 | 4 | 43, 28, 43, 37 |
| 7 | Stepped steel | 88515 | 3 | 43, 45 |
| 8 | Paired steel | 96434 | 3 | 17, 21 |
| 9 | Fuse rail | 104353 | 1 | 29 |
| 10 | Bent rail | 112272 | 3 | 33, 41 |
| 11 | Split rails | 120191 | 3 | 53, 46 |
| 12 | Steel and rail | 128110 | 3 | 25, 41 |
| 13 | Blast baffle | 136029 | 4 | 19, 36, 51, 37 |
| 14 | Twin baffles | 143948 | 3 | 17, 21 |
| 15 | Baffled rail | 151867 | 3 | 45, 33 |
| 16 | Protected gas | 159786 | 5 | 18, 27, 36, 52, 42 |
| 17 | Shared bridge | 167705 | 3 | 34, 37 |
| 18 | Split support | 175624 | 4 | 18, 21, 42, 37 |
| 19 | Reinforced bridge | 183543 | 3 | 17, 21 |
| 20 | Connected site | 191462 | 3 | 29, 17, 44 |

Optimal solver routes may bypass a mechanic. Additional teaching witnesses exercise the actual discoveries: level 9 [33] carries the left rail into gas; level 17 [51,41,45] removes the central pillar, drops the intact six-cell span, then clears both tops. Both have independent event assertions and browser rewind coverage. No hidden rule is needed to win.

## Evidence and honest timing limits

Evidence lives outside git in C:\Users\Younes\Desktop\shared process\forkade-demolition-chain. baseline.json records production forkade-v64, finder without #f-name at 390/1280 and zero console errors. Baseline/after screenshots, full touch/keyboard campaign videos, chapter screenshots and exploratory clips are in that folder.

The interactive agent playthrough used the actual UI with prior knowledge of the model: touch levels 1/5/9/13/17 took 13.1/19.5/12.0/16.1/11.6 seconds; keyboard level 9 (failed plan, rewind, rail) took 10.7s and level 17 (bridge collapse, rewind, repeat) 7.6s. These are expert outliers, not novice research. Automated winning-route execution is faster still. **The 1–3-minute novice target remains unvalidated; no wait/countdown is added to inflate it.** The catalogue is intentionally versioned for future evidence-led tuning.

The browser gate covers Chromium/WebKit, web/dist at 390×844, 844×390 and 1280×844: full 20-level touch/keyboard routes, representative chapter entries elsewhere, map/play/pause/rewind/failure/retry/finish, persistence/denial/idempotency, Assist freeze, Daily exclusion, reward isolation, master gain, reduced effects, native touch scroll/cancel and focused keyboard rewind. Model tests cover every tick of every proof; frame tests compare 60/144/165 Hz. Headless CPU cost is not a physical-phone/GPU 60fps claim.

All visuals/audio are original procedural code; no new third-party asset or licence. Generator/portal/security/style/parity gates and final byte measurements are recorded in the PR. Standalone Sky Hop sources are unchanged and its ZIP must remain byte-identical.
