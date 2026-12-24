# Must-pass basics — owner rule, 21 Dec 2026 (applies to every IAMYNOUI app, old and new)

The owner should never have to repeat these. They come from the UX playbook (sections 10, 11 and 22) and breekit is the reference implementation. Check them before building or changing any screen, and prove them in the PR.

1. Signed-in phone bar has at most five tabs, and the last one is **Me**.
2. **Me** shows the user's name and email on top, then Account rows, with **Sign out** visible as its own row. No settings hidden anywhere else, no gear icons in page corners.
3. **Home** after sign-in is a dashboard: what needs the user now comes first, in numbers, not paragraphs.
4. Every tab, section and button label says what is inside or what happens. No "More", "Extras", "Misc" or similar.
5. Any main job is at most two taps from Home.
6. One main button per screen.
7. Empty, loading and error states exist for every screen.
8. Every PR that touches a screen includes 390px screenshots of the changed screen plus Home and Me, taken with sample data (never real user or child data). **No screenshots, no merge**: the reviewer rejects the PR.
9. A new screen or a changed layout needs the owner's approved 390px mock-up before any code.
10. Buttons, cards, rows and the tab bar follow the owner-approved **Glass** button set (22 Dec 2026): `docs/design/IAMYNOUI-glass-button-set.md`. No dark outlines or hard offset shadows, no emoji or symbols as icons, one icon family per app. Mock-ups and PRs that do not use it are rejected before the owner sees them. Never put `[skip ci]` in a PR title or commit: it stops the production build.
11. Every row, card, list item, tool and notification has its own icon or picture in a tinted tile that says what it is (owner rule, 22 Dec 2026; see "Icon tiles on every item" in `docs/design/IAMYNOUI-glass-button-set.md`). No bare text rows, no emoji, no letter-in-a-square stand-ins.
12. **Test budget (owner rule, 22 Dec 2026): tests cost tokens and time, so run few.** For a styling or wording change: typecheck and build once, plus only the test files that cover the screens you touched, once. No full-suite runs, no repeat runs "to be sure", no split reruns. Run the full suite only when the change touches logic (data, sign-in, payments, timing rules, approvals) or when Claude or the owner asks for it. If a targeted run fails, fix that test and rerun that file only. Say in the PR which files you ran.

Points 1, 2, 3 and 5 apply wherever the app has sign-in; the rest apply to every app, including apps with no accounts. If an older approved design conflicts with this list, this list wins: flag it and fix it, do not copy the old pattern. Keep cost low: no paid services, no CI minutes; screenshots come from a local run.

# FORKADE — agent instructions

- **Deploy (owner decision 11 Dec 2026):** merging to `main` goes live with no test gate. Vercel deploys `web/` + `api/`; Cloudflare Workers Builds redeploys the co-op worker (`forkade-coop`, root `workers/coop`, `npx --yes wrangler@4.167.0 deploy`; the root is set so Cloudflare does not try to pip-install the desktop launcher requirements). `main` has no required status checks and GitHub Actions is off for this repo (so `arcade-tests.yml` and `indexnow.yml` do not run). Run the local checks you need before merging. Owner GO still required for database/storage changes (Redis keys, Durable Object migrations) and anything touching payments.
- Static arcade: deploy `web/`, with no hosted build step. Preserve ECHO RUMBLE beta and all thirteen classic games (eleven 2D, ECHO 3D and RAMPAGE 3D) and rewind controls.
- Games must be original takes on a genre: no copied names, art, piece sets or layouts of existing games (e.g. no Tetris-style 7-tetromino 10x20 well).
- `web/playground.html` lets anyone build a game in the browser; keep its starter game running whenever engine.js changes.
- Rewards (cores, badges, skins, streak) live in `Forkade.rewards` in engine.js and stay in localStorage only. New games get them automatically; add score tiers to `GOALS` (or `meta.goals`).
- Privacy announcements must be true: play/progress/settings are local-first; no cookies, ads or third-party trackers. Anonymous visit/play counts default on (owner decision, 22 Nov 2026); explain this and the Settings opt-out plainly. Only explicit Post shares nickname and score; for Rumble it also shares the input replay and avatar look for three days. Never claim that posted rankings data is not collected.
- Rankings: `api/leaderboard.js` + Upstash Redis (env `KV_REST_API_URL`/`KV_REST_API_TOKEN`). Online rounds start anonymous random two-hour tokens; Post explicitly shares nickname, game, score and random player ID. Add `CAPS` and `lib/runs.js` rate bounds for new games. Tokens are single-use; suspicious score jumps await owner review. These checks are not cheat-proof.
- Daily: `web/daily.js` is shared with the server. Singapore midnight, six seeded games, device-independent daily layouts. Keep gameplay RNG separate from cosmetic randomness; rewind includes RNG state. Daily boards and pending scores expire after three days. Local daily rewards and yesterday's top-ten claim are once per date.
- Stats: `api/stats.js` counts visits/plays with usage counts enabled (default on; Settings opt-out), first-party and cookie-free. No raw IPs, skips bots and Do Not Track / GPC. Owner page `/admin` (`web/admin.html`; `/stats.html` redirects) needs env `STATS_KEY`, sent only as a header and held in sessionStorage; never print it. Preview Redis keys are branch-prefixed; never use production boards for tests.
- Promo: `api/promo.js` validates a closed cosmetic catalog and atomically enforces max uses and per-code device HMAC deduplication. Keep `PROMO_SALT` stable and server-only; rotating it resets repeat-device detection. Ten attempts/minute per salted network hash, expired after 60 seconds. Up to 1000 owner codes, 100,000 cores/code, 1/10/100/unlimited uses; no money. A single local receipt ledger grants cores/cosmetics without changing earned rank, scores, badges or bonus tiers. Existing Rumble parts stay free. Test real Redis only with an isolated preview prefix, then clean up.
- Settings: `web/settings.js` persists only to localStorage. All sound uses the engine's master gain; preserve first-gesture Safari unlock. Respect reduced motion and draw distinct colour-blind symbols in Match/Prism. Sky Hop, Neon Swarm, Sky Striker, Pulse Breaker, Core Match, ECHO Trail and Prism Stacks have portrait layouts (selected from stats).
- 3D: source for RAMPAGE is `web/games3d/rampage.js`; `tools/build_rumble.py` builds Rumble from its core, toys, online, replay and shell sources; fixed 60 Hz input replays, three local echoes and three posted ghosts max, 48 free avatar choices. Forge practice has no ranked or core rewards. `tools/build_rampage.py` reuses ECHO 3D's licensed inline THREE bundle. Both games must work offline, with touch joystick, pause, rewind, rewards and shared settings.
- Generate in order: `python tools/build_ui.py`, `python tools/build_echo3d.py`, `python tools/build_rampage.py`, `python tools/build_rumble.py`, `python tools/make_legal.py` when copy changes, `python tools/build_previews.py`, `python web/build_dist.py`. Commit generated HTML/PNG/dist and bump `web/sw.js` CACHE. Social pages contain the launcher plus per-game metadata; unknown routes show the grid.
- Validate with `npm test` and `npm run test:browser` (set `WEBKIT=1` for WebKit). Cover desktop 1280, portrait 390×844, landscape 844×390, web/dist, privacy, tokens, seed parity, deep links and touch controls. Document actual browser limitations; do not claim physical-device tests from emulation.
- Legal pages (terms, privacy, guidelines, delete) are generated by `tools/make_legal.py` in Breekit's plain-language format. Edit the copy there, bump VERSION/UPDATED, re-run. Keep them true to what the code does.
- Use AGPL-3.0-only for new Forkade code. Keep LICENSE-MIT-prior and third-party license notices. Never commit secrets.
- Use feature branches and PRs for future changes; do not merge without owner approval.
- Verify the grid and both 2D and 3D games at phone and desktop widths before shipping UI changes.
- When this app's public link, status, tagline or main features change, update its row in C:\Users\Younes\Desktop\shared process\apps.md (same day).

## UX standards

- Read `C:\Users\Younes\Desktop\shared process\iamynoui-ux-playbook.md` before any UI change. This shared file is the single source of truth; do not copy it into the repo.
- Follow sections 3.1 (detail rules), 5.1 (motion timings and curves), 6 (code entry, passwords and sign-in), and audit section 22. Record applicable checks and exceptions in every UI PR body, with 390px and 1280px screenshots.
- Section 19 growth features must use real counts and deadlines: no resetting urgency timers, pre-ticked paid or marketing options, hidden “No thanks”, or device-data pricing.
- Before any third-party submission, post the section 13 approvals table: connector, exact requested scopes, console app ID actually used, status, and who must click. Submit missing approvals in one round.
- Keep the existing branch/PR and secret rules: never push to main or force-push; migrations require an owner GO naming the exact file hash. Draft missing Appendix A settings from code and obtain approval before editing the shared playbook.

## Reward and experiment invariants
- Gift/Machine/Assist/Bonus constants live in engine.js; social-proof minimum and the layout experiment live in policy.js. Fair play renders these values; update tests with any rule change.
- Never redraw a committed prize after reload. Keep duplicate refunds and second re-roll guarantee visible. Assist is explicit, fixed for the round, excluded from Daily and ranked/badge progress. Bonus tiers affect round cores only.
- A/B is a local letter, never an identifier. Only existing anonymous-count events carry it; all opt-out/DNT/GPC gates remain. Day-one returns are approximate device-reported aggregates, not a claim of identified users.

## Arcade polish
- Opt in per game with `meta.polished`, world palette/scene, music and first-run hint. New gameplay fields belong in snapshot/restore; keep cosmetic randomness separate from Forkade.rng. Shared World/Juice helpers live in engine.js, honor Reduce motion and route audio through the master gain. Particle cap is 240.
- Run tests/game-upgrades.cjs for seeded replay, simulated 30-second runs, rewind and CPU frame cost; distinguish this from physical-device/GPU frame-rate claims. Save before/after clips outside git in the shared process folder.

## ECHO RUMBLE Phase 2
- Owner approved Phase 2 and the resumed classic polish queue in the 23 Nov ship-all brief, replacing the earlier Phase 1 stop.
- Seven stages, three original bosses, eight seeded 600-tick chaos events and 48 free avatar choices. Keep simulation state rewind-safe; preserve master gain and reduced motion.
- Only explicit Post uploads a bounded, server-replayed input log and preset name. Never invent ghosts; show at most three genuine posted daily runs. Replays expire after three days.
- Forge accepts only the closed preset vocabulary in rumble-rules.js. Five publishes/device/day, 90-day codes, real weekly counts after ten seconds with analytics consent; reports and creator unpublish supported.
- Run rumble.test.cjs, rumble-online.test.cjs, rumble-browser.cjs and rumble-sharing-browser.cjs. Use isolated preview storage, never production test records. Headless CPU timings are not physical-phone frame-rate proof.

## ECHO RUMBLE 2
- Version 3 simulation/replays are separate from the retained legacy v2 verifier. Run tokens bind canonical hero/difficulty/gadget/weekly options; difficulty boards never share a key. Assist and friend races are unranked.
- Keep all XP/mastery/unlock requirements in rumble-v2-rules.js; fair play and promo catalog consume those constants. Forge practice earns no Road XP or cores. Four starters are free; Nova and other Road rewards have fixed visible requirements.
- CC0 source credits and complete licences live in THIRD_PARTY_NOTICES and licenses/. Rebuild GLBs with tools/build_rumble_assets.mjs; selected-hero first load including runtime/portraits must remain <=3MB. Runtime fetches are same-origin; dist embeds assets. Preserve original avatar cosmetics in the optional classic look.
- Live co-op uses the dedicated forkade-coop Worker; preserve hibernation, strict presets, daily caps and opt-in controls. Only genuine explicitly posted replays may produce a friend link; it expires with the replay and must stop resolving after removal/moderation. Never create production sample ghosts.
- Run rumble-v2.test.cjs, rumble-v2-online.test.cjs and rumble-v2-browser.cjs plus all existing checks; verify Android/iPhone emulation and desktop. Do not describe headless render timings as a physical-phone 60 FPS measurement.

## Cleanup and evidence
- Do not commit test screenshots, gameplay recordings or coverage. Use tests/artifacts.cjs and FORKADE_ARTIFACTS; keep production icons, OG images, models and homepage media.
- Preserve the existing compact runtime JavaScript style; use the .editorconfig conventions for new helpers. Do not reformat served bundles just for style.
- npm run test:suite covers the local browser assertions; npm run test:coverage records JS/CSS usage outside the checkout. Coverage gaps alone never justify deleting code.
- Deploy only workers/coop/wrangler.jsonc to forkade-coop. Never change unrelated Workers or billing. Co-op is unranked and rooms expire after 30 minutes idle.

## Shared UI kit
- Follow docs/STYLE.md. Author spacing/type/radius and button rules in web/index.html only; build_ui.py publishes ui.css and the 3D builders inline it. Rebuild the shared kit before every other generator.
- Run tests/style.cjs at 390/1280 for UI changes; preserve the six type sizes, 4px spacing, 44px targets and one visible primary action. Keep before/after proof outside git.

## Security regression gate
- Run node tests/security.cjs and SECURITY_BROWSER=1 for isolated browser attacks; CI also runs the real Redis Lua concurrency check on loopback only. Never attack production or create ranking/promo/Forge test data there. The owner explicitly authorizes temporary co-op smoke rooms; all attack tests remain isolated.
- Owner authentication is X-Stats-Key only; use lib/security.js for body limits, trusted edge IPs and the shared five-failures/ten-minute lockout. Never use X-Forwarded-For for limits.
- Ranked posts require the server-issued seed and single-use token. Player IDs are private bearer secrets: never include pid/owner in public rankings, Forge or ghost output.
- After every generator (including build_dist), run node tools/build_csp.cjs. No unsafe-inline in script-src or HTML event attributes. Keep the local Playground evaluation exception scoped to its page. Run tools/scan_client.cjs; never print matches.
- Run npm run test:coop and tests/coop-browser.cjs for co-op changes, including 2/4 clients, schema/rate/budget/expiry/kill-switch checks.

## How we build (owner decision, 26 Nov 2026)

Read the shared build playbook (`C:\Users\Younes\Desktop\shared process\iamynoui-build-playbook.md`) before any work. Keep it as the single source of truth; do not copy it into this repo.

- Work comes from the queue, issue #50: take the top open item, finish it fully, post one handoff comment (5 lines max, PR link), then take the next. Younes never relays messages between AIs; anything another AI needs goes in the queue.
- Keep the state in the queue issue's body. When the thread passes about 100 comments, start a fresh queue issue, link the old one and update this number.
- Fast lane (wording, spacing, bug fixes that keep the approved design, docs, tests): green checks are enough. Full lane (payments, sign-in, database, new screens, design changes): approved mockup first, 390/1280 screenshots, second-AI review.
- Things that need Younes go in a "Waiting for Younes" list in the queue for his once-a-day approval sitting. Never stop the queue for them.
- New features need evidence (a user asked, or the numbers show a break) and the owner's yes. Bug fixes are always allowed.
- After anything goes wrong or wastes time, add one line to the playbook's lessons log (section 10).
- Where this repo's own rules are stricter, they win.
