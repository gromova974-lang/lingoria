# Lingoria — code review brief

Lingoria is a mobile-first PWA for preparing for the Polish state language exam (B1/B2, *Państwowe egzaminy z języka polskiego jako obcego*), aimed at Russian-speaking learners. The UI is in Russian with an optional Polish interface; all tasks are in Polish.

**Please review for:** logic bugs, data-loss risks, UX dead ends, security, and maintainability. Comments in the code are in Russian.

## Stack and constraints (intentional)

- Plain HTML + vanilla JS + CSS. No framework, no build step, no backend, no accounts.
- **All progress lives in `localStorage`** (key `eliksir.v1`) on one device. Backup is a manual export/import of a JSON file.
- Offline via a service worker (`sw.js`), network-first with cache fallback. `V` is bumped on every release.
- Designed for phones at 390×844. Type scale is deliberately large (captions ≥ 15px, body 17px, titles 19–20px), tap targets ≥ 48px, no visible scrollbars, minimal scrolling.
- Task formats follow the real exam (certyfikatpolski.pl, PKPJ) and CEFR descriptors.

## Second review round

You reviewed this app before (findings R01–R15). Please:

1. **Check the fixes**: [`FIXES-R01-R15.md`](FIXES-R01-R15.md) lists what was done for each finding. Fix commit: `dfe79ae`.
2. **Review what is new since then** (commits `d8c029c`, `8d5737a`, `71579ed`):
   - `js/zvuk.js`: UI sounds detected via a MutationObserver (`.good/.bad`, `ok/no` classes shortly after a tap), background music, ducking while a recording plays, suspend on hidden page.
   - `css/app.css` (end of file): View Transitions, staggered `rise` animation, press feedback, `okpop`/`shake`. Check conflicts with existing transforms and `prefers-reduced-motion`.
   - `js/ui.js`: `audio/index.json` lookup in `play()` (TTS fallback started synchronously in the gesture), `fitOpts` (shrinks long answer options, `.tall` layout), injection of `zvuk.js`.
   - `start.html`: placement test, reading question with a collapsible text box.
   - `gry.html`: photo game with several items per photo.
   - `nastrojki.html`: Sound section.
3. Same output format as last time: numbered findings with file, line, scenario and fix.

## How to run

```
python -m http.server 8770
# open http://localhost:8770/start.html in a phone-sized viewport (390×844)
```

The first launch goes to `start.html`: profile → study days → placement test → home (`index.html`).

## Layout

| Path | What |
|---|---|
| `*.html` | One page per screen. Each page has its own inline `<script>` and page-specific `<style>`. |
| `js/store.js` | **Core state.** Profile, topic and part mastery with a forgetting curve, streak, amulets, study days, plan to the exam, daily recipe, error SRS, day log and ✦ points. |
| `js/recipe.js` | "Recipe of the day": the 4 tasks for today and the "what's next" card shown after a lesson. |
| `js/ui.js` | Shared helpers: toast, data loader, audio player (`play`/`toggle`/`stop`: mp3 first, then per-line mp3, then TTS), date picker, plural. |
| `js/i18n.js` | RU→PL string replacement for the Polish UI. |
| `js/gram.js`, `pisz.js`, `przypisy.js`, `vocab.js` | Grammar checker helpers, writing checks, footnotes for hard words, vocabulary SRS. |
| `js/nav.js` | Bottom nav behaviour. |
| `gry.html` | Mini-games: colours on photos, adjective agreement (gender + accusative: *Widzę czerwoną różę / czarnego kota*), number builder 11–9999, months. ‹ › arrows / swipe to revisit answered rounds. |
| `data/*.json` | Content: grammar tasks, reading, listening scripts (`audio.json`: old `sluchanie` bank used only by the placement test, plus `warianty` = full exam variants with recordings), speaking, writing genres, dictionary (2300 words), theory. |
| `sw.js` | Service worker plus the precache list. |
| `js/zvuk.js` | **New.** Synthesized UI sounds (Web Audio) and optional background music. |
| `audio/index.json` | List of recorded mp3 files, so the player knows up front whether to use TTS (needed on iOS: speech must start inside the tap). |

## Core logic worth checking (`js/store.js`)

- **Forgetting:** effective mastery is `p × (0.4 + 0.6 · 2^(−days/half))`. A session moves `p` 35% toward the session's accuracy. `half` grows ×1.6 when accuracy ≥ 70% and shrinks ×0.7 when < 50% (range 2–60 days).
- **Elixir (readiness):** a 0–100 bar where B1 = 60 and B2 = 100. Each part maps 0–50% → 0–60 and 50–100% → 60–100, averaged over 5 parts. If any part is untested or below 50%, the value is capped at 59, so it never crosses the B1 mark (the exam requires ≥ 50% in every part).
- **Day / streak:**
  - Every finished activity goes through `Store.log()`, which awards ✦ and calls `touch()` to mark the day as studied.
  - The streak counts consecutive studied days. A skipped rest day (from the user's weekday choice) does not break it; studying on a rest day counts as a bonus day. Days are walked as calendar dates (DST-safe).
  - **Amulets:** +1 per 7-day streak, max 2. On load, missed study days are covered automatically if enough amulets are available (`S.saved`).
- **Plan:** remaining study sessions until the exam date × minutes per day, compared with an estimate of needed hours (about 200 h per CEFR level, scaled by the gap to 60%). The suggestion uses only the options the user can actually set (15/30/60 min, number of days).
- **Recipe:** fixed per day in `S.rkinds[day]`. A page ticks its item via `Store.recipeHit(kind)`.
- **Reminders:** no push (no server). The settings screen generates a weekly `.ics` event (RRULE on the chosen weekdays) for the phone's calendar.
- **Data-loss mitigation:**
  - `navigator.storage.persist()`.
  - A one-time "add to Home Screen" hint (iOS Safari evicts storage after 7 days without a visit).
  - A reminder to export a backup every 14 days.

## Suggested focus areas

1. **Date math.** `dayKey()` uses local time, while loops step by `864e5` ms. Check DST transitions (Poland observes DST) and midnight edge cases in `streak()`, `amuletCheck`, `plan()`.
2. **`importJSON`** accepts any object with `v===1`. Is a malformed or hostile file a problem? Is user text (name, own dictionary words) ever inserted via `innerHTML` unescaped?
3. **Service worker update flow.** Can users get stuck on stale HTML/JS/data after a release? Precache-list completeness.
4. **Audio state.** `UI.play/toggle/stop` with tokens: races when switching quickly between recordings, speeds, pages.
5. **Recipe ↔ page contract.** Every recipe kind must be ticked by exactly the right page (`recipeHit` names in each page vs `KIND` in `recipe.js`).
6. **Consistency of ✦ points.** These should now be awarded only in `Store.log`. Look for any leftover double counting.
7. **Accessibility.** Contrast on the dark theme, focus order, labels on icon-only buttons, `prefers-reduced-motion`.
8. **Maintainability.** Large inline scripts per page and duplicated helpers. Suggest low-risk refactors that do not introduce a build step.

## Known limitations (not bugs)

- Progress is per device; there is no sync.
- Only one full listening variant is recorded so far, so listening parts 3–5 repeat after the first pass.
- "Тренировать одну часть" on the exam screen is a placeholder.
- Mini-games intentionally give no ✦ points (they still mark the day as studied).
