/**
 * Records the CogniPace demo.
 *
 * The recorder follows timeline.json (written by make_audio.py), so every
 * click lands on the same clock as the narration. Run it against a live dev
 * server on port 3000.
 *
 *   node submission/demo/record.mjs           full recording
 *   DRY=1 node submission/demo/record.mjs     quick selector check, no video
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8'));
const DRY = Boolean(process.env.DRY);
const SPEED = DRY ? 0.12 : 1;
const RAW_DIR = path.join(HERE, 'raw');
const SHOT_DIR = path.join(HERE, 'dry');
const WIDTH = 1920;
const HEIGHT = 1080;
const TOTAL = plan.total;

const byId = Object.fromEntries(plan.segments.map((segment) => [segment.id, segment]));
const errors = [];

let page;
let t0 = 0;

const at = async (id, offset = 0) => {
  const target = t0 + (byId[id].start + offset) * 1000 * SPEED;
  const delay = target - Date.now();
  if (delay > 0) await page.waitForTimeout(delay);
};

const pause = (seconds) => page.waitForTimeout(seconds * 1000 * SPEED);

const cursor = (x, y) =>
  page.evaluate(
    ([cx, cy]) => {
      const node = document.getElementById('demo-cursor');
      if (node) {
        node.style.transform = `translate(${cx}px, ${cy}px)`;
        node.classList.add('moved');
      }
    },
    [x, y]
  );

const pulse = (x, y) =>
  page.evaluate(
    ([cx, cy]) => {
      const ring = document.createElement('span');
      ring.className = 'demo-pulse';
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
      document.body.appendChild(ring);
      window.setTimeout(() => ring.remove(), 1300);
    },
    [x, y]
  );

const centerOf = async (locator) => {
  await locator.waitFor({ state: 'visible', timeout: 15000 });
  const box = await locator.boundingBox();
  if (!box) throw new Error(`No box for ${locator}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const hover = async (locator) => {
  const { x, y } = await centerOf(locator);
  await cursor(x, y);
  await pause(0.46);
};

const tap = async (locator) => {
  const { x, y } = await centerOf(locator);
  await cursor(x, y);
  await pause(0.3);
  await pulse(x, y);
  await page.mouse.click(x, y);
};

const caption = async (text) => {
  await page.evaluate((value) => {
    const node = document.getElementById('demo-caption');
    if (!node) return;
    if (value) {
      node.textContent = value;
      node.classList.add('on');
    } else {
      node.classList.remove('on');
    }
  }, text);
};

const softClose = async (close, ms = 340) => {
  // Fade the overlay before it unmounts, so panels never vanish in one frame.
  await page.evaluate((duration) => {
    document.querySelectorAll('.overlay').forEach((node) => {
      node.style.transition = `opacity ${duration}ms cubic-bezier(.4,0,.2,1)`;
      node.style.opacity = '0';
    });
  }, ms);
  await page.waitForTimeout(ms + 40);
  await close();
};

const wipeIn = async () => {
  await page.evaluate(() => document.getElementById('demo-wipe')?.classList.add('in'));
  await page.waitForTimeout(560);
};

const wipeOut = async () => {
  await page.evaluate(() => document.getElementById('demo-wipe')?.classList.remove('in'));
  await page.waitForTimeout(120);
};

const navigate = async (locator) => {
  await hover(locator);
  await wipeIn();
  await locator.click({ force: true });
  await page.waitForTimeout(340);
  await wipeOut();
};

const ring = async (locator, hold = 4200) => {
  const box = await locator.first().boundingBox();
  if (!box) return;
  await page.evaluate(
    ([x, y, w, h, ms]) => {
      const node = document.createElement('div');
      node.className = 'demo-ring';
      node.style.left = `${x - 7}px`;
      node.style.top = `${y - 7}px`;
      node.style.width = `${w + 14}px`;
      node.style.height = `${h + 14}px`;
      document.body.appendChild(node);
      window.setTimeout(() => node.classList.add('out'), ms - 560);
      window.setTimeout(() => node.remove(), ms);
    },
    [box.x, box.y, box.width, box.height, hold]
  );
};

const setChapter = async (index) => {
  await page.evaluate((idx) => {
    document.querySelectorAll('.rail-dot').forEach((dot, i) => dot.classList.toggle('on', i === idx));
    document.querySelectorAll('.rail-label').forEach((label, i) => label.classList.toggle('on', i === idx));
  }, index);
};

const style = `
/* Blur layers force slow repaints in the capture, which shows as judder. */
.overlay, .modal, .palette, .topbar, .sheet { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
#demo-cursor {
  position: fixed; left: 0; top: 0; width: 26px; height: 26px; margin: -4px 0 0 -3px;
  background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M5 2.6 L19 12.4 L12.5 13.2 L16.1 20.1 L13.4 21.4 L9.9 14.4 L5.4 18.3 Z' fill='%2317594a' stroke='%23fdfbf6' stroke-width='1.5' stroke-linejoin='round'/></svg>") no-repeat 0 0 / 26px 26px;
  filter: drop-shadow(0 2px 3px rgba(12,26,22,.35)); pointer-events: none; z-index: 2147483646;
  opacity: 0; transition: transform .5s cubic-bezier(.4,0,.2,1), opacity .4s ease;
}
#demo-cursor.moved { opacity: 1; }
#demo-caption {
  position: fixed; left: 50%;   bottom: 16px; transform: translateX(-50%) translateY(14px) scale(.98);
  max-width: 780px; padding: 12px 22px; border-radius: 999px; background: rgba(23,31,28,.88);
  color: #f8f5ef; font: 500 20px/1.3 Inter, system-ui, sans-serif; letter-spacing: .005em;
  opacity: 0; transition: opacity .55s ease, transform .65s cubic-bezier(.4,0,.2,1); pointer-events: none;
  z-index: 2147483644; text-align: center;
  box-shadow: 0 10px 30px rgba(15,25,20,.18);
}
#demo-caption.on { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
#demo-intro {
  position: fixed; inset: 0; z-index: 2147483647; display: grid; place-items: center;
  background: radial-gradient(120% 120% at 50% 0%, #fdfbf5 0%, #f4eddd 58%, #e9e1cd 100%);
  pointer-events: none; transition: transform .8s cubic-bezier(.4,0,.2,1);
  will-change: transform;
}
#demo-intro.out { transform: translateY(-100%); }
#demo-intro .di-inner { display: grid; justify-items: center; gap: 16px; text-align: center; }
#demo-intro .di-eyebrow { letter-spacing: .2em; text-transform: uppercase; font: 700 12px/1 Inter, system-ui, sans-serif;
  color: #1f6b58; opacity: 0; animation: di-up .9s cubic-bezier(.4,0,.2,1) .06s forwards; }
#demo-intro .di-row { display: flex; align-items: center; gap: 18px; }
#demo-intro .di-mark { width: 74px; height: 74px; border-radius: 22px; background: #1f6b58; color: #f7f4ec;
  display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 38px; line-height: 1;
  opacity: 0; transform: scale(.86);
  animation: di-pop .95s cubic-bezier(.4,0,.2,1) .1s forwards, di-float 6.5s ease-in-out 1.1s infinite; }
@keyframes di-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -7px; } }
#demo-intro .di-name { font-family: var(--font-display); font-weight: 600; font-size: 96px; line-height: 1; color: #16211d;
  letter-spacing: -.02em; opacity: 0; transform: translateY(20px); animation: di-up .95s cubic-bezier(.4,0,.2,1) .24s forwards; }
#demo-intro .di-tag { font-family: var(--font-ui); font-size: 27px; color: #4a544f; opacity: 0; transform: translateY(12px);
  animation: di-up .95s cubic-bezier(.4,0,.2,1) .4s forwards; }
#demo-intro .di-rule { width: 0; height: 2px; background: #1f6b58; border-radius: 2px;   animation: di-line 1.1s cubic-bezier(.4,0,.2,1) .56s forwards; }
#demo-intro .di-row { gap: 22px; }
@keyframes di-up { to { opacity: 1; transform: none; } }
#demo-intro::before {
  content: ''; position: absolute; inset: -12%; pointer-events: none;
  background: radial-gradient(38% 38% at 50% 46%, rgba(31,107,88,.10), rgba(31,107,88,0) 70%);
  animation: intro-glow 9s ease-in-out infinite alternate;
}
@keyframes intro-glow { from { transform: scale(1); opacity: .55; } to { transform: scale(1.18); opacity: 1; } }
#demo-wipe {
  position: fixed; inset: 0; z-index: 2147483646; pointer-events: none;
  background: linear-gradient(158deg, #fbf8f1 0%, #f3ecdc 55%, #e8dfcb 100%);
  transform: translateY(101%); transition: transform .58s cubic-bezier(.4,0,.2,1);
  box-shadow: 0 -18px 40px rgba(31,43,37,.12);
}
#demo-wipe.in { transform: translateY(0); }
#demo-wipe::after {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3px;
  background: linear-gradient(90deg, rgba(31,107,88,0), rgba(31,107,88,.65), rgba(31,107,88,0));
}
#demo-rail {
  position: fixed; right: 26px; top: 50%; transform: translateY(-50%); width: 3px; height: 240px;
  background: rgba(31,107,88,.12); border-radius: 3px; pointer-events: none; z-index: 2147483641;
}
#demo-rail-fill {
  position: absolute; inset: 0; background: #1f6b58; border-radius: 3px;
  transform-origin: 50% 0; transform: scaleY(0); animation: rail-fill 180s linear forwards;
}
@keyframes rail-fill { to { transform: scaleY(1); } }
.rail-dot {
  position: absolute; left: 50%; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%;
  background: #fffdf8; border: 2px solid rgba(31,107,88,.4); transform: translateY(-50%) scale(1);
  transition: transform .65s cubic-bezier(.4,0,.2,1), background .65s ease, border-color .65s ease, box-shadow .65s ease;
}
.rail-dot.on { background: #1f6b58; border-color: #1f6b58; transform: translateY(-50%) scale(1.55); box-shadow: 0 0 0 5px rgba(31,107,88,.13); animation: dot-pulse 3.6s ease-in-out infinite; }
@keyframes dot-pulse { 0%, 100% { box-shadow: 0 0 0 4px rgba(31,107,88,.10); } 50% { box-shadow: 0 0 0 9px rgba(31,107,88,.03); } }
.rail-label {
  position: absolute; right: 20px; transform: translateY(-50%) translateX(8px); white-space: nowrap;
  font: 700 12px/1 Inter, system-ui, sans-serif; letter-spacing: .1em; text-transform: uppercase;
  color: #1f6b58;   opacity: 0; transition: opacity .65s cubic-bezier(.4,0,.2,1), transform .65s cubic-bezier(.4,0,.2,1);
  text-shadow: 0 1px 0 rgba(255,253,248,.9);
}
.rail-label.on { opacity: 1; transform: translateY(-50%) translateX(0); }
.demo-ring {
  position: fixed; pointer-events: none; z-index: 2147483640; border-radius: 14px;
  border: 2px solid rgba(176,116,54,.46); box-shadow: 0 0 0 1px rgba(255,252,244,.5) inset;
  animation: ring-in .7s cubic-bezier(.4,0,.2,1) both, ring-pulse 3.6s ease-in-out .7s infinite;
}
.demo-ring.out { animation: none; opacity: 0; transition: opacity .6s cubic-bezier(.4,0,.2,1); }
@keyframes ring-in { from { opacity: 0; transform: scale(.975); } to { opacity: 1; transform: scale(1); } }
@keyframes ring-pulse {
  0%, 100% { box-shadow: 0 0 0 5px rgba(176,116,54,.07); }
  50% { box-shadow: 0 0 0 11px rgba(176,116,54,.025); }
}
#demo-end::before {
  content: ''; position: absolute; inset: -14%; pointer-events: none;
  background: radial-gradient(36% 36% at 50% 48%, rgba(176,116,54,.09), rgba(176,116,54,0) 70%);
  animation: intro-glow 9s ease-in-out infinite alternate;
}
@keyframes di-pop { to { opacity: 1; transform: none; } }
@keyframes di-line { to { width: 196px; } }
#demo-track { position: fixed; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(31,107,88,.12);
  z-index: 2147483647; pointer-events: none; }
#demo-bar { height: 100%; background: #1f6b58; transform-origin: 0 50%; transform: scaleX(0);
  animation: demo-progress 180s linear forwards; }
@keyframes demo-progress { to { transform: scaleX(1); } }
.demo-pulse {
  position: fixed; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%;
  border: 2px solid rgba(176,116,54,.5); pointer-events: none; z-index: 2147483644;
  animation: demo-pulse 1.15s cubic-bezier(.3,.1,.3,1) forwards;
}
@keyframes demo-pulse {
  from { transform: scale(.9); opacity: .55; }
  to { transform: scale(2.9); opacity: 0; }
}
#demo-end {
  position: fixed; inset: 0; display: grid; place-items: center; z-index: 2147483645;
  background: radial-gradient(120% 120% at 50% 0%, #fbf8f1 0%, #f2ece0 55%, #e9e2d2 100%);
  opacity: 0; transition: opacity 1.1s ease; pointer-events: none; font-family: var(--font-ui);
}
#demo-end.on { opacity: 1; }
#demo-end .de-inner { text-align: center; display: grid; gap: 16px; justify-items: center; padding: 46px 64px;
  background: #fffdf8; border: 1px solid #e2dbca; border-radius: 26px; box-shadow: 0 24px 60px rgba(40,44,38,.12);
  animation: end-breathe 16s cubic-bezier(.4,0,.2,1) .8s both; }
@keyframes end-breathe { from { transform: scale(1); } to { transform: scale(1.03); } }
#demo-end .de-inner > * { opacity: 0; transform: translateY(18px); }
#demo-end.on .de-inner > * { animation: de-up 1.1s cubic-bezier(.4,0,.2,1) forwards; }
#demo-end.on .de-mark { animation-delay: .2s; }
#demo-end.on h1 { animation-delay: .45s; }
#demo-end.on p { animation-delay: .75s; }
#demo-end.on .de-tag { animation-delay: 1s; }
#demo-end.on .de-url { animation-delay: 1.25s; }
@keyframes de-up { to { opacity: 1; transform: none; } }
#demo-end .de-url { font-family: var(--font-mono); font-size: 13px; color: #7c857f; }
#demo-end .de-mark { width: 56px; height: 56px; border-radius: 17px; display: grid; place-items: center;
  background: #1f6b58; color: #f7f4ec; font-family: var(--font-display); font-weight: 700; font-size: 28px; line-height: 1; }
#demo-end.on .de-mark { animation: de-up 1.1s cubic-bezier(.4,0,.2,1) .2s forwards, de-float 7.5s ease-in-out 1.5s infinite; }
@keyframes de-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }
#demo-end h1 { margin: 0; font-family: var(--font-display); font-weight: 600; font-size: 54px; line-height: 1.04;
  color: #16211d; letter-spacing: -.015em; }
#demo-end p { margin: 0; font-family: var(--font-ui); font-size: 21px; line-height: 1.4; color: #4a544f; }
#demo-end .de-tag { font-family: var(--font-ui); font-weight: 700; font-size: 12px; line-height: 1;
  letter-spacing: .16em; text-transform: uppercase; color: #1f6b58; }
`;

const inject = async () => {
  await page.addStyleTag({ content: style });
  await page.evaluate(() => {
    if (!document.getElementById('demo-cursor')) {
      const node = document.createElement('div');
      node.id = 'demo-cursor';
      document.body.appendChild(node);
    }
    if (!document.getElementById('demo-caption')) {
      const node = document.createElement('div');
      node.id = 'demo-caption';
      document.body.appendChild(node);
    }
  });
};

const shot = async (name) => {
  if (!DRY) return;
  await page.screenshot({ path: path.join(SHOT_DIR, `${name}.png`) });
};

const smoothScroll = async (pixels) => {
  await page.evaluate((value) => window.scrollBy({ top: value, behavior: 'smooth' }), pixels);
  await pause(1.4);
};

const step = async (name, fn) => {
  try {
    await fn();
    await shot(`${name}-end`);
  } catch (error) {
    errors.push(`${name}: ${error.message}`);
    console.error(`FAILED ${name}: ${error.message}`);
    if (DRY) await page.screenshot({ path: path.join(SHOT_DIR, `${name}-error.png`) }).catch(() => {});
  }
};

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    recordVideo: DRY ? undefined : { dir: RAW_DIR, size: { width: WIDTH, height: HEIGHT } }
  });
  const recStart = Date.now();
  page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.onboard', { timeout: 20000 });
  await inject();
  await page.waitForTimeout(500);
  console.log('app ready');

  await page.evaluate(() => {
    const intro = document.createElement('div');
    intro.id = 'demo-intro';
    intro.innerHTML = `
      <div class="di-inner">
        <div class="di-eyebrow">Ryze Hacks 2026</div>
        <div class="di-row"><div class="di-mark">C</div><div class="di-name">CogniPace</div></div>
        <div class="di-tag">Study at the energy you have.</div>
        <div class="di-rule"></div>
      </div>`;
    document.body.appendChild(intro);
    const track = document.createElement('div');
    track.id = 'demo-track';
    track.innerHTML = '<div id="demo-bar"></div>';
    document.body.appendChild(track);

    const wipe = document.createElement('div');
    wipe.id = 'demo-wipe';
    document.body.appendChild(wipe);

    const rail = document.createElement('div');
    rail.id = 'demo-rail';
    rail.innerHTML =
      '<div id="demo-rail-fill"></div>' +
      [
        [18.33, 'Floor'],
        [30.0, 'The idea'],
        [56.67, 'Recall'],
        [70.56, 'Counts'],
        [77.22, 'Evidence']
      ]
        .map(
          ([top, label]) =>
            `<span class="rail-dot" style="top:${top}%"></span><span class="rail-label" style="top:${top}%">${label}</span>`
        )
        .join('');
    document.body.appendChild(rail);
  });

  // Let the title card finish building before the clock starts, so the cut opens
  // on a complete card and every action still lines up with the voice.
  await page.waitForTimeout(1750);
  t0 = Date.now();
  const loadOffset = (t0 - recStart) / 1000;
  console.log(`intro built; clock at ${loadOffset.toFixed(2)}s`);

  if (DRY) {
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(SHOT_DIR, 'intro.png') });
  }

  const next = () => page.getByRole('button', { name: /Continue|Start my plan/ });

  await step('setup', async () => {
    await at('intro', 2.72);
    await page.evaluate(() => document.getElementById('demo-intro')?.classList.add('out'));
    await at('intro', 3.62);
    await page.evaluate(() => document.getElementById('demo-intro')?.remove());
    await at('setup', 0.8);
    await tap(page.locator('input[placeholder="Your first name (optional)"]'));
    await page.keyboard.type('Maya', { delay: 170 });
    await at('setup', 3.4);
    await tap(page.locator('button.pick').filter({ hasText: 'AP exam' }));
    await at('setup', 5.2);
    const date = new Date();
    date.setDate(date.getDate() + 30);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
    await page.locator('input[type="date"]').fill(iso);
    await at('setup', 7.6);
    await hover(next());
    await at('setup', 13.4);
    await tap(next());
  });

  await step('pace', async () => {
    await at('pace', 1.0);
    await tap(page.locator('.pick-number').filter({ hasText: '20' }));
    await at('pace', 3.4);
    const low = page.locator('button.option').filter({ hasText: 'Low battery' }).first();
    await tap(low);
    if ((await low.getAttribute('aria-pressed')) !== 'true') throw new Error('Low battery was not selected');
    await at('pace', 7.2);
    await hover(page.locator('.ob-floor-art'));
    await at('pace', 12.8);
    await tap(next());
    await page.waitForSelector('.floor-strip', { timeout: 15000 });
  });

  await step('today', async () => {
    await setChapter(0);
    await at('today', 0.1);
    await caption(null);
    await softClose(() => tap(page.getByRole('button', { name: /Start my plan/ })));
    await page.waitForSelector('.floor-strip', { timeout: 15000 });
    await at('today', 5.8);
    await caption(byId.today.caption);
    await at('today', 8.4);
    await hover(page.locator('.floor-strip'));
    await ring(page.locator('.floor-strip'), 4400);
    await at('today', 12.6);
    await hover(page.locator('.plan-tasks, .review-item').first());
    await at('today', 18.9);
    await navigate(page.locator('a.floor-strip-action'));
    await page.waitForSelector('.one-breath-card', { timeout: 15000 });
  });

  await step('breath', async () => {
    await setChapter(1);
    await at('breath', 1.0);
    await caption(byId.breath.caption);
    await at('breath', 2.5);
    await hover(page.locator('.one-breath-glyph'));
    await ring(page.locator('.one-breath-card'), 5200);
    await at('breath', 8.6);
    await hover(page.getByRole('button', { name: /Unfold card/ }));
    await ring(page.getByRole('button', { name: /Unfold card/ }), 2800);
    await at('breath', 11.6);
    await tap(page.getByRole('button', { name: /Unfold card/ }));
    await page.waitForSelector('.learn-layout', { timeout: 15000 });
    await caption(null);
  });

  await step('card', async () => {
    await at('card', 0.9);
    await caption(byId.card.caption);
    await pause(0.8);
    await at('card', 3.4);
    await ring(page.locator('.lesson-visual'), 5600);
    await at('card', 5.0);
    await hover(page.locator('.lesson-visual, .lesson-visual svg').first());
    await at('card', 11.0);
    await page.evaluate(() => {
      document.getElementById('bridge-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    await pause(1.6);
    await at('card', 14.0);
    await tap(page.locator('section[aria-labelledby="bridge-title"] button.chip').first());
    await page.waitForSelector('[role="dialog"]', { timeout: 8000 });
    await at('card', 19.8);
    await softClose(() => tap(page.locator('button[aria-label="Close"]')));
    await at('card', 24.6);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await pause(1.6);
    await at('card', 26.2);
    await hover(page.locator('.notes-card'));
    await ring(page.locator('.notes-card'), 2000);
    await at('card', 29.4);
    await navigate(page.locator('a.side-link[href="#/practice"]'));
    await page.waitForSelector('label.option', { timeout: 15000 });
  });

  await step('practice', async () => {
    await setChapter(2);
    await at('practice', 0.45);
    await caption(null);
    await ring(page.locator('.options'), 4600);
    await at('practice', 3.6);
    await tap(page.locator('label.option').nth(1));
    await at('practice', 5.6);
    await tap(page.getByRole('button', { name: /Check answer/ }));
    await page.waitForSelector('.feedback', { timeout: 15000 });
    await at('practice', 8.0);
    await hover(page.locator('.feedback'));
    await at('practice', 11.6);
    await tap(page.getByRole('button', { name: /Next question/ }));
    await at('practice', 13.8);
    await tap(page.locator('label.option').nth(0));
    await at('practice', 15.8);
    await tap(page.getByRole('button', { name: /Check answer/ }));
    await at('practice', 18.2);
    await hover(page.locator('.feedback'));
    await at('practice', 21.0);
    await smoothScroll(110);
    await at('practice', 24.0);
    await navigate(page.locator('a.side-link[href="#/"]'));
    await page.waitForSelector('.floor-strip.is-met', { timeout: 15000 });
  });

  await step('counts', async () => {
    await setChapter(3);
    await at('counts', 1.2);
    await caption(byId.counts.caption);
    await ring(page.locator('.floor-strip'), 4000);
    await at('counts', 5.2);
    await hover(page.locator('.review-card, .review-item').first());
    await at('counts', 6.4);
    await ring(page.locator('.review-card, .review-item').first(), 3400);
    await hover(page.locator('.floor-strip'));
    await at('counts', 6.5);
    await hover(page.locator('.review-queue, .quick-grid').first());
    await at('counts', 10.4);
    await navigate(page.locator('a.side-link[href="#/progress"]'));
    await page.waitForSelector('#forecast-title', { timeout: 15000 });
  });

  await step('progress', async () => {
    await setChapter(4);
    await at('progress', 1.2);
    await caption(byId.progress.caption);
    await at('progress', 3.4);
    await page.evaluate(() => {
      document.getElementById('forecast-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    await pause(1.6);
    await at('progress', 5.4);
    await ring(page.locator('section[aria-labelledby="forecast-title"]'), 4200);
    await at('progress', 9.4);
    await caption(null);
  });

  await step('search', async () => {
    await at('search', 0.8);
    await page.keyboard.press('Control+K');
    await page.waitForSelector('.palette-input', { timeout: 8000 });
    await at('search', 2.0);
    await caption(byId.search.caption);
    await at('search', 4.4);
    await tap(page.locator('.palette-input'));
    await page.keyboard.type('ATP', { delay: 130 });
    await at('search', 5.6);
    await ring(page.locator('.palette-list'), 3600);
    await at('search', 9.6);
    await hover(page.locator('.palette-list [role="option"]').first());
  });

  await step('close', async () => {
    await at('close', 0.2);
    await page.evaluate(() => {
      const cursor = document.getElementById('demo-cursor');
      if (cursor) cursor.style.display = 'none';
    });
    await at('close', 0.35);
    await softClose(() => page.keyboard.press('Escape').catch(() => {}));
    await caption(null);
    await page.evaluate(() => {
      const node = document.createElement('div');
      node.id = 'demo-end';
      node.innerHTML = `
        <div class="de-inner">
          <div class="de-mark">C</div>
          <h1>Study at the<br />energy you have.</h1>
          <p>One real minute counts as a full day.</p>
          <div class="de-tag">Ryze Hacks 2026</div>
          <div class="de-url">github.com/ashtonfang1/ryze-hacks-2026</div>
        </div>`;
      document.body.appendChild(node);
      requestAnimationFrame(() => node.classList.add('on'));
    });
    await at('close', TOTAL - byId.close.start - 0.4);
  });

  await page.waitForTimeout(600);
  const video = page.video();
  await context.close();
  await browser.close();
  if (video && !DRY) {
    const raw = await video.path();
    console.log(`video: ${raw}`);
  }
  fs.writeFileSync(path.join(HERE, 'load-offset.txt'), loadOffset.toFixed(3));
  if (errors.length) {
    console.error('ERRORS:\n' + errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('recording complete');
  }
}

main().catch(async (error) => {
  console.error(error);
  if (DRY && page) await page.screenshot({ path: path.join(SHOT_DIR, 'fatal.png') }).catch(() => {});
  process.exitCode = 1;
});
