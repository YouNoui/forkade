# Pulse Breaker Levels

Version 1 · owner-requested Step 2 · based on main `92fd014` (merged Demolition Chain PR #61).

Levels complements Endless. The map shows 20 authored walls, completed/current/locked nodes, replay and the next discovery. Every level asks the player to clear the marked targets; from level 17 the goal explicitly includes diamond relays. There are no rewards, rankings, Daily entries, paid retries, waits or new analytics. Three lives refill on an immediate, identical restart. Assist explicitly adds a wider paddle and fourth life, frozen until the next level entry.

## Rules and state

- Logical field 480×560; fixed 60 Hz, ball radius 7, speed 300 throughout all chapters. Paddle speed is 600 units/second. Edge hits change the return angle; a minimum horizontal component prevents a perfectly vertical permanent track. Physics uses swept rectangle contact, earliest-hit ordering, separation and relative shutter motion. Trigonometric vectors and tick positions round to 1e-8 so the same inputs replay exactly across Node, Chromium and WebKit.
- Launches use the existing engine FNV seed and Mulberry32 algorithm, with private snapshotted state. No gameplay randomness comes from cosmetic effects. Replay includes ball/paddle, bricks/HP, drops and duration, lives, tick, seeded launch sequence, relay/gate state, combos, counters and events.
- Level 5: reinforced targets have two visible hit pips. Level 9: starred targets blast a 102-unit circle and can chain; each blast source fires once. Level 13: striped shutters follow deterministic triangular tracks with visible next direction and open side lanes. Level 17: both diamond relays must be hit; each remains lit and their striped gate opens. Relays count in the single marked-target goal.
- Level 3 introduces the marked wide-paddle drop. Catching it gives 12 seconds of width; this is a gameplay duration, not an offer or wait. The visual symbol and text identify it without colour.
- Rewind restores complete transient state, including failure and a just-cleared wall. Local completion commits only through Save & next/map/finish, once per sequential level, outside rewind history. `forkade-breaker-levels-v1` is versioned; storage errors still allow play. `forkade-breaker-levels-hint` stores the skippable first-run hint; How to play repeats it.

## Controls and presentation

The whole field and external steering/launch/rewind controls fit at 390×844, 844×390 and 1280×844. Touch uses a 44px slider or hold buttons; keyboard uses arrows, Space/Enter launch, R/Shift rewind and P pause. Focused buttons retain normal keyboard activation; touch cancel and blur release holds. Pause/visibility loss freezes the simulation. Mute uses the engine master gain.

The map uses the existing Demolition campaign kit and trio B. Five chapters vary their forge lighting, while pips, stars, stripes, diamonds, outlines and arrows preserve non-colour cues. Bounded sparks/trails, real chain notices, hit/return sounds and small shakes answer actions. Reduce effects removes shake, flash and decorative motion while retaining stable collision/goal cues. Art and sounds are original procedural code; no new licensed assets.

The requested toast fix is presentation-only: arcade DOM toasts are suppressed while either campaign screen exists. Streak grants, storage and reward constants are unchanged; leaving a campaign restores the normal toast container.

## Reproducible reachability and replay evidence

`node tools/solve_breaker_levels.cjs <output.json>` searches paddle return choices at the actual integer slider step and emits ordinary target/launch input routes. It never changes ball positions, hit points, paddle width or lives. Unproved walls return null. `tests/breaker-levels.test.cjs` proves all 20 routes, replays their complete state, checks Assist routes, materials, moving-shutter contacts and failure. A further 2,400 launch/angle/shutter-phase samples across all 20 walls must return to the paddle, lose a ball or clear within 60 simulated seconds, with finite coordinates. These are concrete reachability witnesses and bounded sampled loop checks, not a mathematical claim about every possible input.

The browser gate replays all 20 walls through the campaign's ordinary input boundary in Chromium at phone/desktop widths, and chapter representatives across the remaining Chromium/WebKit web/dist matrix. Controlled replay accelerates simulation; it is labelled separately from full real-time recordings and native-input chapter exploration. It also covers retry, failure/finish rewind, reload/storage denial/idempotency, frozen Assist, classic/Daily/reward isolation, engine RNG parity, 60/144/165Hz, focus/touch cancel, mute, reduced effects, CPU cost and stable idle DOM labels.

| Level | Wall | Seed | Verified route seconds | Discovery |
|---|---|---|---|---|
| 1 | Launch wall | 73001 | 42.07 | Practise / combine |
| 2 | Side pockets | 177730 | 31.03 | Practise / combine |
| 3 | Stepped wall | 282459 | 18.68 | Practise / combine |
| 4 | Split wall | 387188 | 38.00 | Practise / combine |
| 5 | Reinforced wall | 491917 | 45.15 | Reinforced pips |
| 6 | Reinforced corners | 596646 | 36.07 | Practise / combine |
| 7 | Layered arch | 701375 | 28.45 | Practise / combine |
| 8 | Reinforced twins | 806104 | 51.33 | Practise / combine |
| 9 | Blast wall | 910833 | 31.40 | Blast chains |
| 10 | Blast clusters | 1015562 | 10.12 | Practise / combine |
| 11 | Reinforced blast | 1120291 | 31.03 | Practise / combine |
| 12 | Staggered blast | 1225020 | 16.90 | Practise / combine |
| 13 | Shutter wall | 1329749 | 34.87 | Moving shutters |
| 14 | Side shutter | 1434478 | 29.23 | Practise / combine |
| 15 | Shuttered blast | 1539207 | 30.82 | Practise / combine |
| 16 | Paired shutters | 1643936 | 59.35 | Practise / combine |
| 17 | Relay wall | 1748665 | 53.08 | Paired relays |
| 18 | Corner relays | 1853394 | 42.48 | Practise / combine |
| 19 | Shuttered relay | 1958123 | 37.63 | Practise / combine |
| 20 | Final forge | 2062852 | 35.77 | Practise / combine |

The 1–3 minute target is a playtest/design target, not a timer. Perfect-information route search is an expert lower bound, not novice playtime. Native-input agent timings and any outliers are recorded in the PR and evidence folder; they must not be presented as novice research or physical-phone FPS.

## Delivery evidence

External evidence: `C:\Users\Younes\Desktop\shared process\forkade-pulse-breaker\` (baseline, production v65, route JSON, full recordings, native touch/keyboard exploration, screenshots, short before/after clips, check logs and exact apps row for Claude). Production v65 was checked before changes at 390/1280: Demolition map loaded, level 1 cleared, zero console errors and no production score writes.

Ship through the AGENTS generator/CSP order, cache v66, both portal builds, full unit/browser/WebKit/security/style suite and unchanged Sky Hop classic hash. Fresh-browser first load at both widths: 860,511 → 893,624 bytes (+33,113; +3.85%), including HTML and decoded same-origin resources. Collection ZIP: 2,727,568 bytes, 10,736,913 unpacked bytes / 8 files. Standalone Sky Hop ZIP remains byte-identical at 24,540 bytes. Active CPU results, independent review and final CI links belong in the PR. No merge or portal submission by the builder.
