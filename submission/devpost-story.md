# CogniPace — Devpost story

Paste the sections below into the Devpost "About the project" box. The tag list goes into "Built with". The code link and the video file link are live. Set `VIDEO_URL` and `DEMO_URL` before you submit.

---

## Inspiration

Most study apps are built for the best version of a student: rested, focused, at a desk with forty-five minutes free.

Real students open them at thirty percent. After school. After a shift. After a day that took too much. The page is a wall of text, the streak is already broken, and the app reports four missed days. So they close the tab, and the app counts that as failure.

I wanted to build the opposite: a study app that starts where the student is, and that treats one small honest action as a real day.

## What it does

CogniPace asks one question before anything else: how much energy do you have?

- **Low battery (10–39%)** — one-sentence cards, two-choice checks, a 12-minute sprint.
- **Steady (40–74%)** — full summary, three takeaways, a 25-minute sprint.
- **Deep focus (75–100%)** — mechanism, exam traps, synthesis prompts, 40 minutes.

The idea and the exam words never change. Only the load changes.

Then the floor. A day is complete after one real minute in Learn or Practice, or one check. Extra steps are optional, and the app says so. A twenty-minute goal is an aim, not a debt.

When even one card is too much, **one-breath view** shows the whole idea in one sentence, in place, with read-aloud. You can unfold it again without losing your position.

Every check feeds a spaced review ladder: 1, 3, 7, 14, 30, 60 days. A miss returns in ten minutes. An exam date pulls reviews forward, so they land before the exam instead of after it.

Three built-in decks (AP Biology, recursion, the French Revolution) each carry a hand-drawn idea map. Notes or a text file become a deck on the device. No account, works offline, installs like an app.

## How I built it

React 19, TypeScript and Vite, with one hand-written design system and inline SVG art. No component library and no backend.

The planning logic is pure TypeScript with 20 unit tests pinned to a DST timezone, plus 2 tests for the drawing map. The planner covers the floor rule, the review ladder, calendar-day streaks, the 28-day grid, the seven-day forecast and backup validation.

State lives in `localStorage`. A hash router carries the deck, the concept and the view, so every idea has a link and the back button works. A service worker caches the app shell. Gemini is optional and only adds fresh analogies, translation and deck polish. With no key, every screen still works.

Accessibility is part of the product, not a settings page: four colour surfaces, three text sizes, bionic reading, a real dyslexia-friendly typeface, read-aloud, a glossary bridge in Spanish, Hindi, Mandarin, French and Arabic, a two-choice check, a breathing reset, and full keyboard support.

## Challenges

The hard part was honesty. "Low energy" could easily become a dumber lesson, so I wrote three full layers per concept and kept the same exam vocabulary at every depth.

The second was the floor. It had to be real, so study minutes are logged only while a Learn or Practice page is open and visible. A day counts only when one of those minutes, or one check, exists. The review maths also had to survive daylight saving changes, which is why every date step uses local calendar days.

The third was restraint. Every diagram uses the theme colours, and only the twelve preset concepts get a detailed mechanism drawing. Custom decks get an abstract pattern, because a wrong drawing teaches a wrong idea.

## What I learned

Load is not difficulty. A student at thirty percent can still do hard thinking; they cannot do a long page. Changing the amount of text, the number of choices and the length of the session helps more than changing the question.

I also learned that a small win has to be visible. "Today counts." does more for a tired student than a percentage ring.

## What's next

Shared decks for a class, a calendar view for exam week, and more language pairs. I also want a teacher view that shows who is stuck, without showing who broke a streak.

## Built with

Paste these into the "Built with" tag field:

`React` · `TypeScript` · `Vite` · `CSS` · `SVG` · `Web Speech API` · `Service Worker` · `localStorage` · `Progressive Web App` · `Google Gemini API` · `Vitest` · `GitHub`

## Links

- Demo site: `DEMO_URL` — deploy `dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages).
- Code: https://github.com/ashtonfang1/ryze-hacks-2026
- Video file: https://github.com/ashtonfang1/ryze-hacks-2026/blob/main/submission/cognipace-demo.mp4
- Video (Devpost field): `VIDEO_URL` — upload the same `cognipace-demo.mp4` to YouTube or Vimeo, then paste that link.

## Media

Devpost crops to 3:2, so the versions in `submission/media/` are already sized for the gallery:

1. `01-today.png` — the floor on Today
2. `02-breath.png` — one-breath view
3. `03-map.png` — a hand-drawn idea map
4. `04-practice.png` — a low-energy two-choice check
5. `05-progress.png` — floor days and the review forecast
