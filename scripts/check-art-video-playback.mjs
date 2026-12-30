// Safari/WebKit smoke test against the real gallery and media delivery.
// Install Playwright + WebKit, then run with ART_SITE_URL=http://127.0.0.1:4383.
// ART_PLAYWRIGHT_MODULE can point to an existing playwright-core installation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const moduleName = process.env.ART_PLAYWRIGHT_MODULE || 'playwright';
const moduleUrl = path.isAbsolute(moduleName)
  ? pathToFileURL(path.join(moduleName, 'index.mjs')).href : moduleName;
const { webkit, devices } = await import(moduleUrl);
const base = process.env.ART_SITE_URL || 'https://dexa.art';
const report = [];
const browser = await webkit.launch({ headless: true });

try {
  const context = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  await page.goto(`${base}/works/`, { waitUntil: 'domcontentloaded' });
  const ids = process.env.ART_VIDEO_IDS?.split(',') || await page.evaluate(() => window.PORTFOLIO.order);

  for (const id of ids) {
    if (!/^[a-z0-9-]+$/.test(id)) throw Error('Unexpected work ID');
    await page.locator(`[data-work="${id}"] .card-image`).click();
    await page.waitForURL(`${base}/works/${id}/`);
    assert.ok(await page.locator('#film').evaluate(video => video.paused));
    await page.locator('.start').tap();
    await page.waitForFunction(() => {
      const video = document.querySelector('#film');
      return video.currentTime > 0.5 || video.error;
    }, null, { timeout: 25000 });
    const initial = await page.locator('#film').evaluate(video => ({
      time: video.currentTime, width: video.videoWidth, height: video.videoHeight,
      paused: video.paused, muted: video.muted, readyState: video.readyState,
      error: video.error && { code: video.error.code, message: video.error.message }
    }));
    report.push({ id, initial });
    assert.equal(initial.error, null, `${id}: Safari must accept the delivered video`);
    assert.ok(initial.time > 0.5 && initial.width > 0 && !initial.paused, `${id}: playback must advance`);
    assert.equal(initial.muted, false, `${id}: artwork sound must stay enabled`);

    await page.locator('#film').evaluate(video => { video.currentTime = 30; });
    await page.waitForFunction(() => {
      const video = document.querySelector('#film');
      return video.currentTime > 30.2 && !video.seeking && video.readyState >= 2;
    }, null, { timeout: 25000 });
    report.at(-1).seek = await page.locator('#film').evaluate(video => ({ time: video.currentTime, readyState: video.readyState }));
    await page.locator('[data-language="en"]').tap();
    assert.equal(await page.locator('[data-note]:visible').getAttribute('lang'), 'en');
    assert.ok(await page.locator('#film').evaluate(video => video.currentTime >= 30 && !video.paused));
    await page.locator('.back').click();
    await page.waitForURL(`${base}/works/#works`);
    assert.equal(await page.locator('video').count(), 0);
    console.log(`PASS ${id}: playback, seek, artist note and return to Works`);
  }

  // Old links in existing public posts must land on the matching paused player.
  await page.goto(`${base}/works/#work=breath-beneath-the-tide`, { waitUntil: 'commit' });
  await page.waitForURL(`${base}/works/breath-beneath-the-tide/`);
  assert.equal(await page.locator('#film').evaluate(video => video.paused), true);
  await page.locator('.start').tap();
  await page.waitForFunction(() => document.querySelector('#film').currentTime > 0.3);
  report.push({ directLink: 'breath-beneath-the-tide', manualPlay: true });
  console.log('PASS legacy link and manual playback');

  // Source-element errors must retain the visible download fallback.
  await page.route('**/ink-breath.mp4', route => route.abort());
  await page.goto(`${base}/works/ink-breath/`, { waitUntil: 'domcontentloaded' });
  await page.locator('.start').tap();
  await page.locator('#error').waitFor({ state: 'visible' });
  assert.match(await page.locator('.credits a[download$=".mp4"]').getAttribute('href'), /\/ink-breath\.mp4$/);
  report.push({ failedSource: 'download fallback visible' });
  console.log('PASS failed-source fallback');
} finally {
  if (process.env.ART_VIDEO_REPORT) fs.writeFileSync(process.env.ART_VIDEO_REPORT, JSON.stringify(report, null, 2));
  await browser.close();
}
