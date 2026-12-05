# Play first

Owner request, 5 December 2026. One PR, `feat/play-first`; no merge or portal submission.

First entry at `/` starts a full-screen Sky Hop echo lesson immediately, with inline controls and a skippable explanation. Returning players get one Continue action for their last campaign's next unfinished level, All games, More and Today's 3. Existing deep links keep their meaning. A saved campaign is never reset by onboarding or the playlist.

Sky Hop's short local route begins with the echo lesson, then climbs with visible height goals. It is separate from Classic, Time Gaps bests, ranked Daily and rewards. Continue chooses the most recently played campaign; pre-existing saves are recognised. If all levels are complete, free replay remains available.

Today's 3 uses Singapore's date and a versioned deterministic schedule: one short Sky Hop route, one Demolition site and one Pulse wall, from different games, identical for everyone. No timed expiry during play, score upload, extra reward or campaign unlock. The recap contains actual completed stages and active play time. Restart is immediate and a playlist can be abandoned without losing campaign progress.

Yesterday's best Sky Hop run is recorded locally as a bounded, adaptively downsampled complete position trace (at most 5,400 points, up to 24 hours) and replayed as a labelled non-colliding ghost. The best is selected by actual run score. Only genuine completed traces from exactly yesterday qualify; no ghost is invented if none exists. Recording excludes teaching, invalid/partial runs and ranked changes; rewind is reflected in the trace. Stored data is versioned, validated and bounded. No network transport is added.

Gifts are claimed automatically through the existing atomic claim/cooldown path, with a brief notification. No reward constants, machine odds or committed prizes change. Settings default to device reduced-motion; audio stays locked until the first trusted interaction. Explicit mute choices persist.

Design uses the existing approved trio B and shared kit. Owner explicitly requested this redesign and authorized execution; no separate approved image is claimed. Before/after screenshots and a second-AI review accompany the PR. Required checks: fresh/returning/storage-denied, campaign migration/resume, playlist rollover/recap/retry, ghost dates/rewind/bounds, reward idempotency, all game/deep-link access, Chromium/WebKit web/dist at 390×844/844×390/1280, security, style, classic parity and both portal builds.
