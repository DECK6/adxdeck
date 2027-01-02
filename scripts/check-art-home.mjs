// Run with the same ART_SITE_URL and ART_PLAYWRIGHT_MODULE as check-art-video-playback.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';

const moduleName = process.env.ART_PLAYWRIGHT_MODULE || 'playwright';
const { webkit, devices } = await import(path.isAbsolute(moduleName)
  ? pathToFileURL(path.join(moduleName, 'index.mjs')).href : moduleName);
const base = process.env.ART_SITE_URL || 'https://dexa.art';
const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname);
const catalog = { window: {} };
vm.runInNewContext(readFileSync(new URL('../works/works.js', import.meta.url), 'utf8'), catalog);
const publicFilms = Array.from(catalog.window.PORTFOLIO.order);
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
    // The optional live feed permits only the production origin. Use the baked-in links locally.
    if (local && request.url() === 'https://dexa-works-posts.dexa-art.workers.dev/v1/films.json') {
      return route.fulfill({ json: { youtube: {}, native: {} }, headers: { 'Access-Control-Allow-Origin': new URL(base).origin } });
    }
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
  const filmUrl = id => new URL('/works/' + id + (en ? '/en/' : '/'), base).href;
  await find('.hero-watch').click();
  await page.waitForURL(filmUrl('ink-breath'));
  assert.ok(await find('#film').evaluate(v => v.paused && !v.muted));
  await find('.start').click();
  await page.waitForFunction(() => {
    const video = document.querySelector('#film');
    return video.currentTime > .25 && !video.muted && video.videoWidth > 0;
  });
  await page.goBack();
  await page.waitForURL(home);
  await page.waitForFunction(() => !document.querySelector('#hero-preview').paused);
  await nav('#works');
  await page.waitForFunction(() => document.querySelector('#hero-preview').paused);
  await find('[data-filter="confluence"]').click();
  const films = await find('[data-home-film]:visible').evaluateAll(nodes => nodes.map(a => a.dataset.homeFilm));
  assert.deepEqual(films, ['gyeol', 'nakhwa']);
  await find('[data-home-film="gyeol"]').click();
  await page.waitForURL(filmUrl('gyeol'));
  assert.equal(await find('dialog').count(), 0);
  assert.equal(await find('[data-note]:visible').getAttribute('lang'), locale);
  await find('a[rel="next"]').click();
  await page.waitForURL(filmUrl('sand-pendulum'));
  await page.goBack();
  await page.waitForURL(filmUrl('gyeol'));
  await page.goBack();
  await page.waitForURL(home + '#works');
  await page.goForward();
  await page.waitForURL(filmUrl('gyeol'));
  assert.ok(await find('#film').evaluate(v => v.paused));
  await page.goBack();
  await page.waitForURL(home + '#works');
  await find('[data-filter="all"]').click();
  assert.deepEqual(await find('[data-home-film]:visible').evaluateAll(nodes => nodes.map(a => a.dataset.homeFilm)), publicFilms);
  console.log('PASS', locale, 'preview, film playback, filter and history traversal');

  await nav('#portfolio');
  await find('[data-project="project-08"] .work-image').click();
  await page.waitForURL(filmUrl('ultraviolet'));
  await find('.exhibit img').evaluate(img => img.decode());
  assert.equal(await find('dialog').count(), 0);
  await page.goBack();
  await page.waitForURL(home + '#portfolio');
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
  await page.goto(home + '?direct=1#work=gyeol', { waitUntil: 'commit' });
  await page.waitForURL(filmUrl('gyeol') + '?direct=1');
  assert.ok(await find('#film').evaluate(v => v.paused));
  assert.equal(await find('[data-note]:visible').getAttribute('lang'), locale);
  await page.goto(home + '?from=works#works');
  assert.equal(await find('#hero-preview').getAttribute('src'), null);
  await page.evaluate(() => document.fonts.ready);
  const last = find('[data-home-film]').last();
  await last.evaluate(link => link.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const startY = await page.evaluate(() => scrollY);
  const lastUrl = await last.evaluate(link => link.href);
  await last.press('Enter');
  await page.waitForURL(lastUrl);
  await page.goBack();
  await page.waitForURL(home + '?from=works#works');
  await page.waitForFunction(target => Math.abs(scrollY - target) < 2, startY);
  await page.goto(home + '#studio');
  await page.waitForFunction(() => location.hash === '#studio');
  assert.equal(await find('[data-page-language]').getAttribute('href'), en ? '/#about' : '/en/#works');
  const profile = en ? '/about-deck.html?lang=en' : '/about-deck.html';
  if (await find('#mobile-menu-btn').isVisible()) await find('#mobile-menu-btn').click();
  await find(`header a[href="${profile}"]:visible`).press('Enter');
  await page.waitForURL(new URL(profile, base).href);
  assert.ok(await find('.cover-card img').evaluate(img => img.naturalWidth > 0 && img.getBoundingClientRect().top < innerHeight));
  assert.equal(await find('.artist-bio:visible').getAttribute('lang'), locale);
  await find('header a[href="#career-gateway"]:visible').click();
  for (const filter of await find('.filter-btn').all()) {
    await filter.press('Enter');
    assert.equal(await filter.getAttribute('aria-pressed'), 'true');
    assert.equal(await find('.career-card:visible').count(), Number(await filter.locator('span').innerText()));
  }
  for (const type of ['협업 문의', '강의 문의']) {
    await find(`[data-inquiry-type="${type}"]`).click();
    assert.equal(await find('#inquiry-type').inputValue(), type);
  }
  assert.equal(submissions, 1);
  console.log('PASS', locale, 'About cover, gallery biography, filters and inquiry selection');
  assert.deepEqual(errors, []);
  console.log('PASS', locale, 'mock inquiry, manual deep link playback, reduced motion, keyboard navigation and scroll position');
  await context.close();
}

try {
  for (const locale of ['ko', 'en']) await checkHome(locale);
} finally {
  await browser.close();
}
