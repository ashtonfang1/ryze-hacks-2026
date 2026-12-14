/**
 * Clean 3:2 stills for the Devpost gallery. No cursor and no captions.
 *
 *   node submission/demo/stills.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'media');
const WIDTH = 1440;
const HEIGHT = 960;

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
const page = await context.newPage();

const shot = async (name) => {
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  console.log(`wrote ${name}.png`);
};

await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.onboard', { timeout: 20000 });

await page.locator('input[placeholder="Your first name (optional)"]').fill('Maya');
await page.locator('button.pick').filter({ hasText: 'AP exam' }).first().click();
const date = new Date();
date.setDate(date.getDate() + 30);
const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
await page.locator('input[type="date"]').fill(iso);
await page.getByRole('button', { name: /Continue/ }).click();
await page.waitForTimeout(500);
await page.locator('.pick-number').filter({ hasText: '20' }).click();
await page.locator('button.option').filter({ hasText: 'Low battery' }).first().click();
await page.getByRole('button', { name: /Continue/ }).click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: /Start my plan/ }).click();
await page.waitForSelector('.floor-strip', { timeout: 15000 });
await page.waitForTimeout(5000);
await shot('01-today');

await page.locator('a.floor-strip-action').click();
await page.waitForSelector('.one-breath-card', { timeout: 15000 });
await shot('02-breath');

await page.getByRole('button', { name: /Unfold card/ }).click();
await page.waitForSelector('.learn-layout', { timeout: 15000 });
await page.evaluate(() => {
  document.querySelector('.lesson-visual')?.scrollIntoView({ block: 'center' });
});
await shot('03-map');

await page.locator('a.side-link[href="#/practice"]').click();
await page.waitForSelector('label.option', { timeout: 15000 });
await page.locator('label.option').nth(1).click();
await page.getByRole('button', { name: /Check answer/ }).click();
await page.waitForSelector('.feedback', { timeout: 15000 });
await page.waitForTimeout(600);
await shot('04-practice');

await page.getByRole('button', { name: /Next question/ }).click();
await page.waitForTimeout(500);
await page.locator('label.option').nth(0).click();
await page.getByRole('button', { name: /Check answer/ }).click();
await page.waitForSelector('.feedback', { timeout: 15000 });
await page.waitForTimeout(6000);

await page.locator('a.side-link[href="#/progress"]').click();
await page.waitForSelector('#forecast-title', { timeout: 15000 });
await page.waitForTimeout(600);
await shot('05-progress');

await browser.close();
