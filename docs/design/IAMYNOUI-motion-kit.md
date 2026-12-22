# IAMYNOUI motion kit and hooks (owner approved 22 Dec 2026, all apps)

Owner's words: buttons "bouncing a little like in iphone", pages that "really show that the website is live", "when saving something it shows that its saving", "more dynamic, cuz it looks very static", plus "something with a hook" using curiosity, ease of use and fun.

Reference you can run: `IAMYNOUI-motion-kit-prototype.html` in this folder (also at https://claude.ai/artifact/7j96hvntNiPEzcZsBxQqFW for the owner). Copy the CSS values from it. It sits on top of the Glass set (`IAMYNOUI-glass-button-set.md`); colours, radii and layouts do not change.

## 1. Tokens
- Spring easing, one for the whole family:
  `--spring: linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)`
- Durations: press down 90ms, spring back 550ms, tab pill 600ms, cards in 700ms with 55ms stagger, sheet 750ms, toast 700ms.
- Animate `transform` and `opacity` only. No layout properties, no animation library, no new dependency. CSS plus the Web Animations API.
- `@media (prefers-reduced-motion: reduce)`: all of it off; states still change instantly.

## 2. Parts (every app)
1. **Press.** Every button, chip, row that navigates and switch: scale to .94 on press, spring back on release.
2. **Tab bar.** The active pill slides between tabs with the spring; the newly active icon hops once.
3. **Screen in.** Header and cards rise 22px and fade in, staggered. Once per navigation, never on every re-render.
4. **Live chip.** Green pulsing dot + "Live · now / 5s ago". Show it ONLY on screens whose data really refreshes by itself (realtime subscription or polling), and tie the seconds to the last successful fetch. No connection or stale data: show "Offline" or "Updated 2 min ago" in grey with no pulse. Never decorative.
5. **Arrivals.** A row that arrives while the screen is open drops in from above with a short tint flash. A new unread count pops on the tab badge.
6. **Saving.** The button that saves is the progress indicator: label becomes "Saving…" with a fill, then turns green "Saved" with a check for about 650ms, then returns. Disable it while saving. On failure it shakes once and says what to do.
7. **Percentages are real or absent.** Show a number only when it is measured: file and video uploads (bytes sent of total), multi-step generation where steps are known (step 2 of 5), exports. A normal save has no real percentage, so it gets "Saving… → Saved" with an indeterminate fill, not an invented number, and is never slowed down to show one.
8. **Sheets and toasts.** Bottom sheets spring up over a dimmed page; toasts spring down from the top, one at a time, and leave by themselves.
9. **Numbers.** Money and counts on dashboards count up once when the screen opens.
10. **Completion.** A real finished job (rent received, job approved, booking confirmed) gets one small burst in the app's colours. Once per event, never on page load, never for an ordinary save.
11. **Waiting on someone.** When the user is waiting for another person, show three typing-style dots and say who ("Waiting for Mr Tan to confirm"). Only where the other side's state is actually known.

## 3. Hooks (honest by rule)
Every hook uses the user's own real data. No invented counts, no fake "3 people are viewing", no fake deadlines, no countdown that resets. (UX playbook: growth tricks only with real counts, deadlines and claims.)
- **Streak.** A run of real, consecutive good outcomes, shown as a number and six small markers, with the next step in one line. It grows at the moment the real event lands.
- **Tap to reveal.** One card that flips to show a small true summary of the user's own history ("Your 2026 in this home").
- **Quick chips.** Under the Home header, up to three one-tap shortcuts to the things people come to do. A chip that toggles shows its new state on itself.
- **Next step.** After any completion, say the one next thing in a line.

### Per app
| App | Streak | Reveal card | Completion burst | Live | Notes |
|---|---|---|---|---|---|
| **Marblepot** | Kid: days in a row (exists). Parent: days all check-ins answered | Kid: "Your week in marbles" | Parent approves; marbles drop into the jar one by one | Parent Home when a kid checks in | Kid screens: playful, bigger bounce. No pressure wording to children: a broken streak says "Start a new one today", never guilt. |
| **Nestunio** | Tenant: months on time. Landlord: months fully collected | "Your year in this home" | Rent received | Rent, Home, Inbox | As in the prototype. |
| **Tikki** | Days with everything done | "Your week" | Last reminder of the day ticked: ring fills and bursts | Reminders for someone: "seen", "done" | Tick circle springs; done row slides out. |
| **breekit** | None | Creator: "Your page this month" (views, clicks: real) | Booking confirmed, payout sent | Inbox and Bookings | Pitch video upload shows real percent. Profile completeness ring only from real fields. |
| **Riskmateria** | None | None | Quiet green check only, no burst | Home "Needs you" count | Compliance audience: keep springs subtle (scale .97), no playful hooks. PDF build shows real steps. |
| **Forkade** | Day streak (exists) | None | Already in games | None (no accounts) | Apply press, sheet and toast springs to the launcher only. Do not touch game loops. |

## 4. Proof and budget
- This is styling plus small display logic: basic 12 applies. Typecheck and build once, touched test files once. No full suite.
- Screenshots cannot show motion, so each PR adds: 390px screenshots of the mid-states (saving, upload at a percentage, toast in, sheet open) and one line per part saying where it was applied. The owner checks the feel on his phone before the next app starts.
- No database migration. A streak or summary that needs data the app does not have is left out and reported, not faked.
