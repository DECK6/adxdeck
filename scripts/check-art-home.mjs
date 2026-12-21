// Run with the same ART_SITE_URL and ART_PLAYWRIGHT_MODULE as check-art-video-playback.mjs.
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const moduleName = process.env.ART_PLAYWRIGHT_MODULE || 'playwright';
const { webkit, devices } = await import(path.isAbsolute(moduleName)
  ? pathToFileURL(path.join(moduleName, 'index.mjs')).href : moduleName);
const base = process.env.ART_SITE_URL || 'https://dexa.art';
const browser = await webkit.launch();

async function checkHome(locale) {
  const en = locale === 'en';
  const context = await browser.newContext(en ? devices['iPhone 13'] : { viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(25000);
  // No analytics or real inquiries, even when checking the published site.
  let submissions = 0;
  await context.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'POST') {
      if (request.url() !== 'https://api.web3forms.com/submit') return route.abort();
      submissions++;
      return route.fulfill({ json: { success: true }, headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    if (request.url().includes('googletagmanager.com/')) return route.abort();
    return route.continue();
  });
  const home = new URL(en ? '/en/' : '/', base).href;
  const find = selector => page.locator(selector);
  const nav = async hash => {
    const link = find(`.dx-nav-links a[href="${hash}"]`);
    await link.click();
    await page.waitForFunction(hash => {
      const top = document.querySelector(hash).getBoundingClientRect().top;
      const header = document.querySelector('.home-chrome').getBoundingClientRect().bottom;
      const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      return document.querySelector('.dx-nav-links [aria-current="location"]')?.hash === hash &&
        (Math.abs(top - header) <= 1 || end);
    }, hash);
  };
  const isOpen = selector => find(selector).evaluate(node => node.open);
  await page.goto(home, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const video = document.querySelector('#hero-preview');
    return video.currentTime > .15 && video.muted && !video.paused;
  });
  await find('#preview-toggle').click();
  assert.ok(await find('#hero-preview').evaluate(v => v.paused));
  await find('#preview-toggle').click();
  await page.waitForFunction(() => !document.querySelector('#hero-preview').paused);
  await find('.hero-watch').click();
  await page.waitForFunction(() => {
    const video = document.querySelector('#viewer-video');
    return video.currentTime > .25 && !video.muted && video.videoWidth > 0;
  });
  assert.ok(await find('#hero-preview').evaluate(v => v.paused));
  assert.equal(page.url(), home + '#work=ink-breath');
  await find('#close-viewer').click();
  await page.waitForFunction(() => !location.hash && !document.querySelector('#hero-preview').paused);
  await nav('#works');
  await page.waitForFunction(() => document.querySelector('#hero-preview').paused);
  await find('[data-filter="confluence"]').click();
  const films = await find('[data-home-film]:visible').evaluateAll(nodes => nodes.map(a => a.dataset.homeFilm));
  assert.deepEqual(films, ['gyeol', 'nakhwa']);
  await find('[data-home-film="gyeol"]').click();
  await find('#next-work').click();
  assert.equal(page.url(), home + '#work=nakhwa');
  await find('#next-work').click();
  assert.equal(page.url(), home + '#work=gyeol');
  await page.goBack();
  assert.equal(page.url(), home + '#works');
  await page.waitForFunction(() => !document.querySelector('#viewer').open);
  await page.goForward();
  await page.waitForFunction(() => document.querySelector('#viewer').open);
  assert.equal(page.url(), home + '#work=gyeol');
  assert.ok(await find('#viewer-video').evaluate(v => v.paused));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => location.hash === '#works' && !document.querySelector('#viewer-video-source').hasAttribute('src'));
  assert.ok(await find('#hero-preview').evaluate(v => v.paused));
  await find('[data-filter="all"]').click();
  assert.equal(await find('[data-home-film]:visible').count(), 10);
  console.log('PASS', locale, 'preview, film playback, filter, wrap and close');

  await nav('#portfolio');
  await find('[data-project="project-08"] .work-image').click();
  assert.ok(await isOpen('#image-viewer'));
  await find('#image-viewer img').evaluate(img => img.decode());
  await find('#image-viewer button').click();
  await nav('#devlab');
  assert.deepEqual(await find('.lab-feature h3').allTextContents(), ['DEXA Dome Lab', 'Anamorphic Sim', 'Ringsplat']);
  assert.equal(await find('.lab-item:visible').count(), 0);
  const languageTarget = await find('[data-page-language]').boundingBox();
  assert.ok(languageTarget.width >= 24 && languageTarget.height >= 24);
  const dome = find('.lab-feature img').first();
  await dome.scrollIntoViewIfNeeded();
  const box = await dome.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  assert.ok(await isOpen('#dome-lab'));
  await find('#dome-lab summary').press('Enter');
  assert.equal(await isOpen('#dome-lab'), false);
  await find('.lab-archive summary').click();
  assert.equal(await find('[data-dev]:visible').count(), 17);
  assert.equal(await find('[data-page-language]').getAttribute('href'), (en ? '/' : '/en/') + '#devlab');
  await find('.footer-links a[href="#solutions"]').click();
  assert.ok(await isOpen('#solutions'));
  console.log('PASS', locale, 'exhibition, featured projects, full lab, education and language switch');

  await nav('#contact');
  assert.equal(await find('#contact-form').getAttribute('action'), 'https://api.web3forms.com/submit');
  await find('#name').fill('Local test');
  await find('#email').fill('test@example.invalid');
  await find('#message').fill('Intercepted in the browser');
  await find('#submit-btn').click();
  await page.waitForFunction(() => document.querySelector('#success-message').textContent.length > 0);
  assert.equal(submissions, 1);
  assert.equal(await find('#message').inputValue(), '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(home + '?direct#work=gyeol', { waitUntil: 'load' });
  assert.ok(await isOpen('#viewer'));
  assert.ok(await find('#viewer-video').evaluate(v => v.paused));
  assert.equal(await find('#viewer-description').getAttribute('lang'), locale);
  await find('#close-viewer').click();
  assert.equal(await find('#hero-preview').getAttribute('src'), null);
  await page.waitForFunction(() => !location.hash);
  // On a fresh fragment URL, native history traversal can refocus the section.
  await page.goto(home + '?from=works#works');
  await page.evaluate(() => document.fonts.ready);
  const last = find('[data-home-film]').last();
  await last.evaluate(link => link.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const startY = await page.evaluate(() => scrollY);
  await last.click();
  await find('#close-viewer').click();
  await page.waitForFunction(() => location.hash === '#works' &&
    !document.querySelector('#viewer').open && !document.querySelector('#viewer-video-source').hasAttribute('src'));
  assert.ok(await last.evaluate(link => document.activeElement === link));
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - startY) < 2);
  await page.goto(home + '#studio');
  await page.waitForFunction(() => location.hash === '#studio');
  assert.equal(await find('[data-page-language]').getAttribute('href'), en ? '/#about' : '/en/#works');
  assert.deepEqual(errors, []);
  console.log('PASS', locale, 'mock inquiry, manual deep link playback, reduced motion, card position and focus');
  await context.close();
}

try {
  for (const locale of ['ko', 'en']) await checkHome(locale);
} finally {
  await browser.close();
}
