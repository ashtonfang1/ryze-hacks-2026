# CogniPace — Devpost form sheet

Field values for the Devpost "Project details" and "Additional info" steps. The story has its own file.

## Other steps

Project name, elevator pitch and short description are in [`README.md`](../README.md) under "Submission copy".

## Additional info (for judges and organizers)

The Devpost "Additional info" step has three fields:

- **Which category are you submitting under?** — select `Accessible Education`. It is one choice only; `Student Wellbeing and Productivity` is the other close fit.
- **Ryze Submission ID** — paste `RYZE-J5GDUA`.
- **GitHub Repo/ The Live App** — paste `https://cognipace-ol9ycm.freebuff.site`. The repository link `https://github.com/ashtonfang1/ryze-hacks-2026` also works in this field.

## Before you submit

- **Ryze Submission ID** — `RYZE-J5GDUA`. Paste it into the "Ryze Submission ID" field in the Devpost "Additional info" step.
- **Video demo link** — needs a YouTube or Vimeo URL. See the last section.

## Project Story ("About the project")

Paste the whole of [`devpost-story.md`](devpost-story.md). It has no notes and no placeholders.

## Built with

Add these tags one at a time. Limit: 25 tags, 64 characters each.

- React
- TypeScript
- Vite
- CSS
- SVG
- Web Speech API
- Service Worker
- localStorage
- Progressive Web App
- Google Gemini API
- Vitest
- GitHub
- Accessibility
- Offline First
- Spaced Repetition

## "Try it out" links

Add both links:

- `https://cognipace-ol9ycm.freebuff.site` — live app. No account and no API key are needed. All data stays in the browser.
- `https://github.com/ashtonfang1/ryze-hacks-2026` — public repository. The README gives the run steps: `npm install`, then `npm run dev`.

The brief asks for "a public link to your code repository or a working demo link". These give both.

## Image gallery

All five files are in one zip: [`cognipace-gallery.zip`](cognipace-gallery.zip) (1.1 MB). Devpost accepts only JPG, PNG or GIF in the gallery, so unzip it first, then select all five files at once in the upload box.

Upload these files from `submission/media/` in this order. Each is a PNG at 1440 × 960 (3:2) and under 0.4 MB. Limits: 5 MB per file, 15 files.

| Order | File | What it shows |
| --- | --- | --- |
| 1 | `01-today.png` | Today: one real minute, or one check, is a full day. |
| 2 | `02-breath.png` | One-breath view: the whole idea in one sentence. |
| 3 | `03-map.png` | The hand-drawn idea map for glycolysis. |
| 4 | `04-practice.png` | A low-energy recall check with two choices. |
| 5 | `05-progress.png` | Progress: floor days, checks and the review forecast. |

## Tools, APIs and AI models

React 19, TypeScript, Vite, hand-written CSS, inline SVG, Web Speech API, localStorage, a service worker, Vitest, and Google Gemini 2.5 Flash (optional; adds analogies, translation and deck polish). AI coding assistance for the build. Playwright, Edge TTS and ffmpeg were used only to make the demo video.

## Video demo link

Devpost embeds the video only from YouTube or Vimeo. The copy on GitHub does not fill this field, so upload `submission/cognipace-demo.mp4` by hand. This is the 4K master. If you already uploaded the old 1080p file, upload this one as a new video and use its link.

1. Upload the file to YouTube or Vimeo. It is 3:00 long, 3840 × 2160 (4K) and 89 MB. The brief allows up to 3 minutes.
2. Set it to Public or Unlisted.
3. Wait until YouTube finishes processing the 4K version. This can take several minutes after the video appears.
4. On the watch page, click the gear icon, open Quality, and choose 2160p. "Auto" can pick a lower quality in full screen. Keep 2160p in theater and full-screen mode.
5. Paste the link into "Video demo link".

Suggested YouTube title:

> CogniPace — Study at the energy you have (3-minute demo)

Suggested YouTube description:

> CogniPace is a study app for students who are too low on energy to start. One real minute counts as a full day. Built for Ryze Hacks 2026.
> Live demo: https://cognipace-ol9ycm.freebuff.site
> Code: https://github.com/ashtonfang1/ryze-hacks-2026

Repo copy of the video: https://github.com/ashtonfang1/ryze-hacks-2026/blob/main/submission/cognipace-demo.mp4
