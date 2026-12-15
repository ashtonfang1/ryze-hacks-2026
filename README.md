# CogniPace

**Study at the energy you have. One real minute counts as a full day.**

CogniPace is a study app for students who are too tired, too anxious or too overloaded to start. You tell it how much energy you have. It changes the reading density, the checks and the sprint length to fit. It also keeps a daily plan and a spaced review schedule, so the app answers the two questions students actually have: *what do I do now?* and *what did I forget?*

## What makes it different

Most study apps plan for a student at 100%, then use streaks and due counts to create debt. CogniPace starts with a **floor**: one real minute in Learn or Practice, or one check. That is a complete day. The plan can grow from there, but the extra steps are never owed.

When even one full card is too much, **one-breath view** collapses the same concept to one sentence in place. It keeps your position and notes, keeps read-aloud available, and lets you unfold the full card when you are ready. The depth changes; the idea does not.

Every preset concept has a **hand-drawn idea map**. The drawing carries the mechanism, so the page can say less. The diagrams use the theme colors and need no network request.

Built for **Ryze Hacks 2026** — Accessible Education + Student Wellbeing and Productivity.

---

## The problem

Most study tools are built for a student at 100%. Real students open them at 30%, after school, after a shift, after a bad day. Then the wall of text feels impossible, they close the tab, and they fall further behind. The tool did not fail because the student was lazy. It failed because the tool had one setting.

Cognitive load is not a character trait. It moves during the day, and it moves hard for students with ADHD, dyslexia, anxiety, chronic illness, caring duties or a second language. A learning tool should meet the student where they are, not where the syllabus assumes they are.

## What CogniPace does

**1. A plan with a floor, not a dashboard.** Today opens with a floor: one real minute or one check. The rest of the plan is optional: review what is due, read one card, answer one check. A green “floor met” state is the main win of the day, and it replaces the goal ring on Today. A 20-minute goal is an aim, not a debt.

**2. A 10–100% energy dial, not a difficulty menu.** The dial sets one of three honest modes:

| Mode | Energy | What changes |
| --- | --- | --- |
| Low battery | 10–39% | One sentence per card, two-choice checks, a 12-minute sprint |
| Steady | 40–74% | Full summary, three takeaways, one analogy, four-choice checks, 25 minutes |
| Deep focus | 75–100% | Mechanism, exam traps, synthesis prompts, 40 minutes |

Every mode uses the **same concept and the same exam vocabulary**. Low energy is not a dumber version of the lesson. It is the same idea with less load.

Need less in the moment? **One-breath view** on Learn collapses the current card to one sentence without changing the concept, the deck or your place. Unfold it when you want the rest.

**3. Spaced review that uses your own recall.** Every correct check moves a concept along a 1 → 3 → 7 → 14 → 30 → 60 day ladder. A miss brings it back in ten minutes. When an exam date is set, the last interval is pulled forward so reviews land before the exam instead of months after it. Due cards appear on Today, in the review queue, in each deck and in a seven-day forecast on Progress. No fake mastery: the schedule is built from what you actually answered.

**4. A concept path, not a feed.** Four concepts with prerequisites, mastery states and a visible progress bar. You always know where you are, and every concept has its own link (`#/learn/preset-bio-atp/2`) so the back button and a shared link both work.

**5. A coach that reacts to friction, not just scores.** Two wrong answers in a row triggers a choice: take a 60-second reset, or drop to the short card. That is a load signal, not a knowledge signal.

**6. Explain it back, checked on device.** Write or speak a Feynman-style explanation. The coach compares it with the key moves in the card, then names one gap and asks one Socratic question. No API key needed; nothing leaves the browser.

**7. Your own notes become a deck.** Paste notes or upload a `.txt`/`.md` file. CogniPace finds four ideas in order, writes a short card, a full card and a deep card for each, pulls out key terms, and builds cloze questions with two-choice and four-choice versions. The deck is built on device, so it works offline in a classroom with no Wi-Fi.

**8. Your own notes, per concept.** Each card has a private note box that saves as you type and flushes even if you leave the page at once. Notes are tied to the concept, not the deck, so they follow the idea through review and show up in search.

**9. Search from anywhere.** Press <kbd>⌘K</kbd> or <kbd>Ctrl K</kbd> (or `/`) to jump to a page, an action, any concept in any deck, or the text of your own notes. Every result is a real link.

**10. A backup you control.** Download a JSON file with decks, notes, review dates, attempts and settings. Restore it on another laptop. Your Gemini key is never included. Clear data only when you mean it.

**11. Accessibility is the product, not a settings page.**
- Four colour surfaces, including warm paper and a low-glare midnight mode.
- Three text sizes, bionic reading, reduced motion and a true dyslexia-friendly typeface (Atkinson Hyperlegible) with wider spacing.
- Tap any key term for a plain-language definition.
- Read aloud with adjustable speed.
- Language bridge: key terms side by side in Spanish, Hindi, Mandarin, French or Arabic. English exam terms always stay visible. A Gemini key adds full-sentence translation.
- Keyboard navigation, skip link, visible focus, ARIA live announcements, focus-trapped dialogs, a two-choice mode and a 60-second reset.
- A real `prefers-reduced-motion` and in-app reduced-motion switch.

**12. Honest by design, and installable.** Progress, notes and settings stay in `localStorage`. There is no account, no backend, no tracking, and no key in the repository. Fonts are self-hosted, a service worker caches the app shell, and the web manifest makes it installable like an app.

## The app

CogniPace is a multi-page app, not one long scroll. A persistent sidebar on desktop and a five-item tab bar on mobile keep each job separate:

| Page | What lives there |
| --- | --- |
| Today | Greeting, exam countdown, floor-first plan, review queue, quick actions and deck shelf |
| Learn | One adaptive card at a time, URL-backed one-breath view with read-aloud, rescue kit, language bridge, per-concept notes and the coach rail |
| Path | The full concept map, mastery and review timing for the current deck |
| Practice | Recall check, friction handling and explain-it-back |
| Decks | Built-in and personal decks, search, due filter, last studied and delete with undo |
| Build a deck | Notes or file to cards, offline or with optional Gemini polish |
| Progress | Mastery, floor days, real study time, 28-day activity, review forecast, weak spots and recent checks |
| Reset | Breathing exercise |
| Settings | Profile and exam date, daily goal, appearance, reading aids, language, Gemini key, backup, install and keyboard help |

Routes are hash-based (`#/learn`, `#/practice`) so the app works on any static host with no server rewrite. Deep links include the deck and concept (`#/learn/preset-bio-atp/2`) and the practice tab (`#/practice?tab=feynman`).

## Try it

**Live demo:** <https://cognipace-ol9ycm.freebuff.site> — open it in any browser. No account and no API key are needed, and all data stays in your browser.

The app ships with three complete decks:

- AP Biology — cellular respiration and ATP synthesis
- Computer Science — recursion and call stack frames
- World History — causes of the French Revolution

First run asks for a name (optional), a deadline, a daily goal and the energy you have now. Skip is allowed. Nothing is sent anywhere.

### Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Node 22 or newer.

```bash
npm run build      # typecheck + production build
npm test           # 22 unit tests for the floor, review schedule, DST-safe streak/grid, forecast, backup and drawing map
npm run typecheck
```

### Live site

<https://cognipace-ol9ycm.freebuff.site> is a Freebuff Sites deploy. It serves `dist/` through a small static Worker in `site/worker.js` (manifest: `site.manifest.json`; site ID and URLs: `site/site.json`). Run `npm run build`, then deploy `dist/` with the Freebuff Sites tool.

### Optional: Gemini

The app works fully offline, including coaching, planning and deck building. If you want AI-written analogies, full card translation and an AI-polished deck, open **Settings → Gemini** and paste a [Google AI Studio](https://aistudio.google.com/app/apikey) key. The key is stored in this browser only and sent only to Google's API.

**Never commit a key.** There is no key in the source, and there is no `.env` dependency.

## How it works

- **React 19 + TypeScript + Vite.** No UI framework; one hand-written design system in `src/styles.css` with theme tokens per palette.
- **Adaptive content model.** Each concept stores three authored layers: `lowBattery`, `steady` (summary, takeaways, analogy) and `deep` (nuance, exam trap, synthesis prompt). A fourth layer turns known terms into tappable glossary entries.
- **An on-device tutor engine** (`src/lib/engine.ts`): plain-language rewrite, interest-based analogy kits, keyword and coverage scoring for explain-back, a note parser that produces concepts and questions, and a curated six-language glossary.
- **A pure planning module** (`src/lib/plan.ts`): the floor rule, review ladder with an exam-date cap, daily stats, calendar-day streaks, 28-day activity grid, seven-day forecast and backup validation. Date steps use local calendar days, so DST never drops a day. No React and no browser APIs, so the maths is unit-tested in a DST timezone.
- **Shared state** (`src/lib/store.tsx`): profile, energy, decks, mastery, attempts, sessions, reviews and notes. Real study minutes are logged only while a Learn or Practice page is open and visible; partial minutes are discarded.
- **URL as state.** The hash router carries deck, concept and practice tab. Changing concept or deck updates the URL, and opening a link restores both.
- **Optional Gemini layer** with a timeout and graceful fallback. If the call fails, the offline result is used and the student is told.
- **Offline layer.** Self-hosted fonts, a web manifest with 192/512 px icons, and `public/sw.js` (network-first pages, cache-first assets) registered only in production builds.

```
src/
├── App.tsx                 app shell, route outlet, search, onboarding, toast, shortcuts
├── pages/                  Today, Learn, Path, Practice, Decks, Build, Progress, Reset, Settings
├── data/presets.ts         three authored decks
├── lib/router.tsx          hash router with deck/concept params and deep links
├── lib/store.tsx           shared state, URL sync, review scheduling, plan, backup, clock
├── lib/plan.ts             pure schedule, streak, forecast, stats and backup validation
├── lib/plan.test.ts        20 plan tests, pinned to a DST timezone
├── lib/art.ts              preset-only concept-to-drawing map
├── lib/art.test.ts         2 drawing-map tests, including custom decks
├── lib/engine.ts           tiers, plain text, analogies, assessment, notes → deck, AI (optional)
├── lib/hooks.ts            persistence, focus trap, speech, sprint, install prompt
├── components/
│   ├── Sidebar.tsx         desktop navigation and deck progress
│   ├── Header.tsx          top bar, breadcrumb, search trigger, mobile tab bar
│   ├── ConceptArt.tsx      inline SVG idea maps and small concept glyphs
│   ├── FloorArt.tsx        floor mark and onboarding floor path
│   ├── Onboarding.tsx      three-step first-run setup
│   ├── CommandPalette.tsx  ⌘K search over pages, actions, concepts and notes
│   ├── StudyNotes.tsx      per-concept note with debounced save and leave-page flush
│   ├── PageHeader.tsx      shared page title block
│   ├── DeckPicker.tsx      deck switcher for page toolbars
│   ├── Lesson.tsx          adaptive card, glossary, rescue kit, language bridge
│   ├── Practice.tsx        adaptive recall check, friction handling, explain-it-back
│   ├── Builder.tsx         notes → deck
│   ├── Calm.tsx            breathing reset
│   ├── ConceptMap.tsx      path, mastery, progress
│   └── CoachRail.tsx       sprint timer, next best step
└── styles.css              design tokens, app shell, pages, components, responsive rules
```

`public/` holds the manifest, service worker and icons. `legacy/cognipace_prototype_v1.tsx` is the first single-file prototype and is kept for history only. `docs/ryze-hacks-2026-brief.md` holds the hackathon page that shaped the requirements.

### Local data keys

`cp:settings`, `cp:profile`, `cp:energy`, `cp:decks`, `cp:deck`, `cp:node`, `cp:mastery`, `cp:attempts`, `cp:sessions`, `cp:reviews`, `cp:notes`, `cp:wins`, `cp:onboarded`.

## Judging notes

| Criterion | Where to look |
| --- | --- |
| Innovation | A floor-first day, one-breath view, and bandwidth as an input, not a difficulty setting. The same content at three loads, a plan that can end after one honest minute, and friction triggers care instead of more questions. |
| Impact | Built for the student who cannot start, and for the student who forgets. Works offline on a school laptop; installs like an app; notes and backup stay on the device. |
| Technical execution | Type-safe React; URL state with deep links; real spaced review with tested date maths; real study minutes; export/import validation; graceful AI fallback; no account. |
| Design and UX | A real app shell, separate pages, one primary action per view, a 62-character reading measure, four contrast-tested surfaces, search everywhere, and a mobile tab bar with a More sheet. |
| Presentation | Three complete demo decks, a one-click example deck, first-run setup, and a clear narrative for a 3-minute video. |

## Submission copy

Paste these into the Devpost form.

**Project name** (60 max)

> CogniPace

**Elevator pitch** (one line)

> Study at the energy you have. One real minute counts as a full day.

**Short description** (problem and who it helps)

> Most study apps assume you are at 100%. CogniPace starts at the energy you actually have. Every idea has three reading depths, every day has a floor, and every check schedules the next review. Built for students who are too tired, too anxious or too overloaded to start.

**Try it out links**

- Live app: https://cognipace-ol9ycm.freebuff.site
- Code: https://github.com/ashtonfang1/ryze-hacks-2026

**Additional info (for judges and organizers)**

- Category: Accessible Education (one choice only; Student Wellbeing and Productivity also fits)
- Ryze Submission ID: RYZE-J5GDUA
- GitHub Repo/ The Live App: https://cognipace-ol9ycm.freebuff.site

**About the project** (paste into the Devpost "Project Story" box)

Paste the whole story from [`submission/devpost-story.md`](submission/devpost-story.md). It is ready as is, with no placeholders.

**Tools, APIs and models**

Paste the list from the "Tools, APIs and AI models" section of [`submission/devpost-form.md`](submission/devpost-form.md). It names the optional model: Google Gemini 2.5 Flash.

**Video**

`submission/cognipace-demo.mp4` — 3:00, 3840 × 2160 (4K), 25 fps, 89 MB. A real recording of the app: an animated title card, a calm voice track, a quiet music bed, captions, a chapter rail, soft warm rings on each key element, slow cream page wipes and a closing card.

The capture is 1080p. The master upscales it with Lanczos to 4K and encodes at x264 CRF 13, with stereo 48 kHz audio at the same −14.8 LUFS. A 4K upload makes YouTube serve its 2160p VP9/AV1 stream instead of a low-bitrate 1080p one.

Watch it in the repo: https://github.com/ashtonfang1/ryze-hacks-2026/blob/main/submission/cognipace-demo.mp4

For the Devpost video field, follow the upload steps in [`submission/devpost-form.md`](submission/devpost-form.md). After upload, wait for YouTube to finish 4K processing, then choose 2160p in the quality menu.

**Story, form fields and gallery**

`submission/devpost-story.md` is the final "Project Story" text, ready to paste. `submission/devpost-form.md` lists the Additional info values (category, Ryze Submission ID, live app link), the "Built with" tags, the "Try it out" links, the tools list, the gallery images in upload order and the video upload steps. Gallery images are in `submission/media/` (1440 × 960, 3:2, each under 0.4 MB).

To rebuild the video:

```bash
npm run dev                                    # keep port 3000 open
npm i -D playwright && npx playwright install chromium
pip install edge-tts imageio-ffmpeg
python3 submission/demo/make_audio.py          # voice, timeline, script
node submission/demo/record.mjs                # writes raw/ and load-offset.txt
```

Then cut at the clock and mux the voice. The recorder builds the title card first and only then starts its clock, so the offset it prints is the exact cut point:

```bash
FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")  # imageio-ffmpeg ships the binary
TRIM=$(cat submission/demo/load-offset.txt)   # the recorder writes this
$FF -ss "$TRIM" -i submission/demo/raw/*.webm \
  -i submission/demo/narration.wav -t 180 \
  -filter_complex "[0:v]fps=25,scale=3840:2160:flags=lanczos+accurate_rnd+full_chroma_int,\
setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv,\
tpad=stop_mode=clone:stop_duration=4,format=yuv420p[v];\
[1:a]volume=8dB,alimiter=limit=0.72:level=0,pan=stereo|c0=c0|c1=c0,\
aresample=48000:resampler=soxr:precision=28,volume=-3dB[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 13 -profile:v high -level 5.1 \
  -g 50 -keyint_min 25 -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -color_range tv -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart \
  submission/cognipace-demo.mp4
```

`alimiter` must run with `level=0`. With its default auto level it lifts the peaks back to 0 dBFS and the track clips.

The raw capture is 1080p at 25 fps. Upscaling to 4K with Lanczos makes YouTube use its 2160p VP9/AV1 streams. The audio becomes dual-mono stereo at 48 kHz; the −3 dB trim keeps the integrated loudness at −14.8 LUFS. The encode takes about 8 minutes on two cores.


Edge TTS needs a network connection. Playwright, Edge TTS and ffmpeg are only for the demo video; the app itself needs none of them.

## Demo video outline

This is the shipped cut. `submission/cognipace-demo.mp4`.

1. **0:00–0:03 — Title card.** CogniPace, the tagline, Ryze Hacks 2026.
2. **0:03–0:18 — Low-energy setup.** Name, AP exam, 20 minutes a day, Low battery. The page narrows as the dial moves.
3. **0:18–0:33 — Pace.** Energy and time set the size of the plan.
4. **0:33–0:54 — Today.** The floor lands: one real minute, or one check. The daily goal is an aim, not a debt.
5. **0:54–1:11 — One breath.** One sentence, your place kept. Unfold the full card.
6. **1:11–1:42 — The idea map.** Glycolysis drawn by hand. A key term opens plain words. The note stays private.
7. **1:42–2:07 — Recall check.** Two choices. One miss returns in ten minutes; the next answer is right.
8. **2:07–2:19 — Today counts.** One check closed the floor. The review queue is already set.
9. **2:19–2:31 — Progress.** Floor days, checks, and the week's forecast. Evidence, not a score.
10. **2:31–2:45 — Search.** Control K finds any concept, page or note.
11. **2:45–3:00 — Close.** No account, no server, works offline. Title card and repository link.

## AI use, honestly

- The interface, engine, note parser and content were built for this project with AI coding assistance.
- The three built-in decks were authored for the demo; every claim on a card is exam-level content, not a quote.
- At runtime, AI is optional. With no key, every feature works, and the coach, planner and builder run locally. With a key, three features use Gemini: fresh analogies, full card translation and AI-polished decks.
- No user data is sent anywhere by default.

## Built for

Ryze Hacks 2026 · Accessible Education, Student Wellbeing and Productivity · repository: `ashtonfang1/ryze-hacks-2026`

The code is provided for the hackathon submission. The hackathon brief in `docs/` belongs to Ryze Hacks.
