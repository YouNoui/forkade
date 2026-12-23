# Forkade language review

Ready for Claude. The launcher, player menu, settings, first Sky Hop lesson and Marblepot game-time controls use keyed copy. Browser preferences are loaded before controls are created. No player content is scanned. The generated static JS bundle includes every locale for offline play.

The catalogue covers 1228 messages per language. The missing-key, RTL and plural tests in tests/world.test.cjs passed. Chrome captures below use synthetic local preferences and a simulated game-time gate at 390 × 844. The nickname input retained the literal value Home.

[Language picker](picker.png) · [Review table](high-care.md)

| Language | Home | Menu | Settings | Sky Hop |
| --- | --- | --- | --- | --- |
| en | [home](en-home.png) | [menu](en-menu.png) | [settings](en-settings.png) | [sky](en-sky.png) |
| ms | [home](ms-home.png) | [menu](ms-menu.png) | [settings](ms-settings.png) | [sky](ms-sky.png) |
| id | [home](id-home.png) | [menu](id-menu.png) | [settings](id-settings.png) | [sky](id-sky.png) |
| zh | [home](zh-home.png) | [menu](zh-menu.png) | [settings](zh-settings.png) | [sky](zh-sky.png) |
| ja | [home](ja-home.png) | [menu](ja-menu.png) | [settings](ja-settings.png) | [sky](ja-sky.png) |
| ko | [home](ko-home.png) | [menu](ko-menu.png) | [settings](ko-settings.png) | [sky](ko-sky.png) |
| th | [home](th-home.png) | [menu](th-menu.png) | [settings](th-settings.png) | [sky](th-sky.png) |
| vi | [home](vi-home.png) | [menu](vi-menu.png) | [settings](vi-settings.png) | [sky](vi-sky.png) |
| ar | [home](ar-home.png) | [menu](ar-menu.png) | [settings](ar-settings.png) | [sky](ar-sky.png) |
| fr | [home](fr-home.png) | [menu](fr-menu.png) | [settings](fr-settings.png) | [sky](fr-sky.png) |
| de | [home](de-home.png) | [menu](de-menu.png) | [settings](de-settings.png) | [sky](de-sky.png) |
| es | [home](es-home.png) | [menu](es-menu.png) | [settings](es-settings.png) | [sky](es-sky.png) |
| pt | [home](pt-home.png) | [menu](pt-menu.png) | [settings](pt-settings.png) | [sky](pt-sky.png) |
| it | [home](it-home.png) | [menu](it-menu.png) | [settings](it-settings.png) | [sky](it-sky.png) |

## Gallery and legal pages

All four official English legal documents retain their bodies. Their notices, navigation and data controls use localized messages. An Arabic and German phone check used the configured script policy, opened the deletion confirmation and cancelled it.

- gallery · [Arabic](ar-gallery.png) · [German](de-gallery.png)
- terms · [Arabic](ar-terms.png) · [German](de-terms.png)
- privacy · [Arabic](ar-privacy.png) · [German](de-privacy.png)
- guidelines · [Arabic](ar-guidelines.png) · [German](de-guidelines.png)
- delete · [Arabic](ar-delete.png) · [German](de-delete.png)
- confirm · [Arabic](ar-confirm.png) · [German](de-confirm.png)

## Playground and administration

Used a local owner fixture and intercepts for every API call. The editor ran the supplied starter game and preserved the typed draft through reset cancellation. Developer code, technical names and player content remain unchanged.

- playground · [Arabic](ar-playground.png) · [German](de-playground.png)
- admin-stats · [Arabic](ar-admin-stats.png) · [German](de-admin-stats.png)
- admin-moderation · [Arabic](ar-admin-moderation.png) · [German](de-admin-moderation.png)
- admin-promo · [Arabic](ar-admin-promo.png) · [German](de-admin-promo.png)

## Locker and prize machine

The local fixture contains a duplicate skin, a 25-core refund and a guaranteed second re-roll. The displayed name comes from the skin ID even when the original result was saved in English.

- locker · [Arabic](ar-locker.png) · [German](de-locker.png)
- skins · [Arabic](ar-skins.png) · [German](de-skins.png)

- Sky Hop start · [Arabic](ar-sky-start.png) · [German](de-sky-start.png)
- Assist offer · [Arabic](ar-assist.png) · [German](de-assist.png)

## Gift codes and updates

390px [Arabic](ar-redeem.png) and [German](de-redeem.png) gift receipts. Tested local fixtures for a mixed gift, redeemed receipt, invalid code, exhausted code, timeout on attempts (429) and expiry in German, Arabic, Japanese and Thai. All gift requests were intercepted. No real codes were redeemed. The version date uses the selected locale.

## Direct game URLs

All 14 entry routes opened in Chrome at 390px using local rewrite rules and the script policy. Each locale showed the selected game-time label, with no page errors or horizontal overflow. These captures show the game-time gate. Unlocked screens follow below.

|Route|Arabic|German|
|---|---|---|
|/breaker|[ar](ar-entry-breaker.png)|[de](de-entry-breaker.png)|
|/demo|[ar](ar-entry-demo.png)|[de](de-entry-demo.png)|
|/drift|[ar](ar-entry-drift.png)|[de](de-entry-drift.png)|
|/glass|[ar](ar-entry-glass.png)|[de](de-entry-glass.png)|
|/match|[ar](ar-entry-match.png)|[de](de-entry-match.png)|
|/prism|[ar](ar-entry-prism.png)|[de](de-entry-prism.png)|
|/skyhop|[ar](ar-entry-skyhop.png)|[de](de-entry-skyhop.png)|
|/striker|[ar](ar-entry-striker.png)|[de](de-entry-striker.png)|
|/swarm|[ar](ar-entry-swarm.png)|[de](de-entry-swarm.png)|
|/trail|[ar](ar-entry-trail.png)|[de](de-entry-trail.png)|
|/wrecker|[ar](ar-entry-wrecker.png)|[de](de-entry-wrecker.png)|
|/echo3d|[ar](ar-entry-echo3d.png)|[de](de-entry-echo3d.png)|
|/rumble|[ar](ar-entry-rumble.png)|[de](de-entry-rumble.png)|
|/rampage|[ar](ar-entry-rampage.png)|[de](de-entry-rampage.png)|

## Rankings

Sample scores only. Confirmed all-time empty results and daily outage handling, checked the literal names Home & Play and Settings, cancelled both actions and observed zero leaderboard writes.

|390px|Rankings|Report|Remove|
|---|---|---|---|
|ar|[ranks](ar-ranks.png)|[report](ar-report.png)|[forget](ar-forget.png)|
|de|[ranks](de-ranks.png)|[report](de-report.png)|[forget](de-forget.png)|
|ja|[ranks](ja-ranks.png)|[report](ja-report.png)|[forget](ja-forget.png)|
|th|[ranks](th-ranks.png)|[report](th-report.png)|[forget](th-forget.png)|

## Offline download

Opened the generated single file in offline Chrome at 390px and changed the language twice through the picker. Confirmed German LTR and Arabic RTL after reload. The collection portal also packaged locally.

- download/forkade.html · [Arabic](ar-download.png) · [German](de-download.png)

## Challenge timer and offline instructions

The timer uses a complete localized message on every tick. The calendar still uses Singapore midnight. Browser-specific instructions were exercised with simulated user agents at 390px, without installing an app.

|Language|Daily menu|Install instructions|
|---|---|---|
|de|[timer](de-daily.png)|[install](de-install.png)|
|ar|[timer](ar-daily.png)|[install](ar-install.png)|
|ja|[timer](ja-daily.png)|[install](ja-install.png)|
|th|[timer](th-daily.png)|[install](th-install.png)|

## Fair Play

/fair.html opened at 390px for all 14 languages. Checked table widths, 14 game rows, 13 skins and the difficulty readout. Corrected a 6px overflow in Spanish and Italian. Verified the separate local portal archive has no online-only sections and opens offline.

[de](de-fair.png) · [ar](ar-fair.png) · [ja](ja-fair.png) · [th](th-fair.png)

## Sky Hop and common gameplay

Used the local unlocked game with synthetic end-of-round scores. Checked physical left/right order independent of text direction. No scores were posted. Both portal build targets packaged locally.

|Language|Game|Pause|Score|
|---|---|---|---|
|de|[game](de-hop.png)|[pause](de-pause.png)|[score](de-score.png)|
|ar|[game](ar-hop.png)|[pause](ar-pause.png)|[score](ar-score.png)|
|ja|[game](ja-hop.png)|[pause](ja-pause.png)|[score](ja-score.png)|
|th|[game](th-hop.png)|[pause](th-pause.png)|[score](th-score.png)|

## Arcade play and round results at 390px

Local sample rounds with a simulated score for the results screen.

Game | German | Arabic | Japanese | Thai
---|---|---|---|---
glass | [play](de-glass-run.png) [result](de-glass-end.png) | [play](ar-glass-run.png) [result](ar-glass-end.png) | [play](ja-glass-run.png) [result](ja-glass-end.png) | [play](th-glass-run.png) [result](th-glass-end.png)
drift | [play](de-drift-run.png) [result](de-drift-end.png) | [play](ar-drift-run.png) [result](ar-drift-end.png) | [play](ja-drift-run.png) [result](ja-drift-end.png) | [play](th-drift-run.png) [result](th-drift-end.png)
trail | [play](de-trail-run.png) [result](de-trail-end.png) | [play](ar-trail-run.png) [result](ar-trail-end.png) | [play](ja-trail-run.png) [result](ja-trail-end.png) | [play](th-trail-run.png) [result](th-trail-end.png)
striker | [play](de-striker-run.png) [result](de-striker-end.png) | [play](ar-striker-run.png) [result](ar-striker-end.png) | [play](ja-striker-run.png) [result](ja-striker-end.png) | [play](th-striker-run.png) [result](th-striker-end.png)
swarm | [play](de-swarm-run.png) [result](de-swarm-end.png) | [play](ar-swarm-run.png) [result](ar-swarm-end.png) | [play](ja-swarm-run.png) [result](ja-swarm-end.png) | [play](th-swarm-run.png) [result](th-swarm-end.png)
match | [play](de-match-run.png) [result](de-match-end.png) | [play](ar-match-run.png) [result](ar-match-end.png) | [play](ja-match-run.png) [result](ja-match-end.png) | [play](th-match-run.png) [result](th-match-end.png)
wrecker | [play](de-wrecker-run.png) [result](de-wrecker-end.png) | [play](ar-wrecker-run.png) [result](ar-wrecker-end.png) | [play](ja-wrecker-run.png) [result](ja-wrecker-end.png) | [play](th-wrecker-run.png) [result](th-wrecker-end.png)
prism | [play](de-prism-run.png) [result](de-prism-end.png) | [play](ar-prism-run.png) [result](ar-prism-end.png) | [play](ja-prism-run.png) [result](ja-prism-end.png) | [play](th-prism-run.png) [result](th-prism-end.png)

## Pulse Breaker and Demolition Chain at 390px

Campaign maps and all 40 level names use catalogue keys. Captures show level 1 and simulated level 17 controls, plus the separate endless modes. No campaign progression or score data changed.

View | German | Arabic | Japanese | Thai
---|---|---|---|---
breaker-map | [view](de-breaker-map.png) | [view](ar-breaker-map.png) | [view](ja-breaker-map.png) | [view](th-breaker-map.png)
breaker-level | [view](de-breaker-level.png) | [view](ar-breaker-level.png) | [view](ja-breaker-level.png) | [view](th-breaker-level.png)
breaker-controls | [view](de-breaker-controls.png) | [view](ar-breaker-controls.png) | [view](ja-breaker-controls.png) | [view](th-breaker-controls.png)
breaker-endless | [view](de-breaker-endless.png) | [view](ar-breaker-endless.png) | [view](ja-breaker-endless.png) | [view](th-breaker-endless.png)
breaker-result | [view](de-breaker-result.png) | [view](ar-breaker-result.png) | [view](ja-breaker-result.png) | [view](th-breaker-result.png)
demo-map | [view](de-demo-map.png) | [view](ar-demo-map.png) | [view](ja-demo-map.png) | [view](th-demo-map.png)
demo-level | [view](de-demo-level.png) | [view](ar-demo-level.png) | [view](ja-demo-level.png) | [view](th-demo-level.png)
demo-controls | [view](de-demo-controls.png) | [view](ar-demo-controls.png) | [view](ja-demo-controls.png) | [view](th-demo-controls.png)
demo-endless | [view](de-demo-endless.png) | [view](ar-demo-endless.png) | [view](ja-demo-endless.png) | [view](th-demo-endless.png)
demo-result | [view](de-demo-result.png) | [view](ar-demo-result.png) | [view](ja-demo-result.png) | [view](th-demo-result.png)

## Echo 3D and Rampage 3D

The two offline frames carry only their own messages and shared controls. 390px game captures with software WebGL.

Language | Echo 3D | Rampage 3D
---|---|---
de | [islands](de-echo3d-game.png) | [city](de-rampage-game.png)
ar | [islands](ar-echo3d-game.png) | [city](ar-rampage-game.png)
ja | [islands](ja-echo3d-game.png) | [city](ja-rampage-game.png)
th | [islands](th-echo3d-game.png) | [city](th-rampage-game.png)

## Rumble and Forge
Local software WebGL and simulated accounts. No live sharing or publication. Wide captures use 1280px.

View | German | Arabic | Japanese | Thai
---|---|---|---|---
rumble-game | [view](de-rumble-game.png) | [view](ar-rumble-game.png) | [view](ja-rumble-game.png) | [view](th-rumble-game.png)
rumble-collection | [view](de-rumble-collection.png) | [view](ar-rumble-collection.png) | [view](ja-rumble-collection.png) | [view](th-rumble-collection.png)
rumble-lesson | [view](de-rumble-lesson.png) | [view](ar-rumble-lesson.png) | [view](ja-rumble-lesson.png) | [view](th-rumble-lesson.png)
rumble-fight | [view](de-rumble-fight.png) | [view](ar-rumble-fight.png) | [view](ja-rumble-fight.png) | [view](th-rumble-fight.png)
forge | [view](de-forge.png) | [view](ar-forge.png) | [view](ja-forge.png) | [view](th-forge.png)
publish | [view](de-publish.png) | [view](ar-publish.png) | [view](ja-publish.png) | [view](th-publish.png)

- coop · [ar](ar-coop.png) · [de](de-coop.png)
- preset · [ar](ar-preset.png) · [de](de-preset.png)
- admin-lock · [ar](ar-admin-lock.png) · [de](de-admin-lock.png)
- starter · [ar](ar-starter.png) · [de](de-starter.png)
- wide · [ar](ar-wide.png) · [de](de-wide.png)
- wide-play · [ar](ar-wide-play.png) · [de](de-wide-play.png)

## Route checks
- [x] / and /index.html, /playground.html, /fair.html, /download/forkade.html
- [x] /admin and /admin.html, /stats and /stats.html redirect
- [x] /delete.html, /terms.html, /privacy.html, /guidelines.html
- [x] /r/coop/:code and /r/:code with a local test code
- [x] All 14 game URLs in the gallery above and their entries/*.html targets, including embedded games3d/echo3d.html, games3d/rampage.html and games3d/rumble.html

Review sensitive copy in [high-care.md](high-care.md). The official legal bodies stay English with local notices. Game and hero names, player text, code examples, key names and external share payloads are preserved. The static web and portal builds completed locally.
