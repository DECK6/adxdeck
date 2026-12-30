import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('works/works.js'), context);
const catalog = context.window.PORTFOLIO;
const ids = Array.from(catalog.order);
const projectIds = ['project-09', 'project-08', 'project-01', 'project-02', 'project-04', 'project-05', 'project-06', 'project-07', 'project-03'];

test('both homepages expose the ordered Works catalog with localized permanent links', () => {
  for (const file of ['index.html', 'en/index.html']) {
    const html = read(file);
    const entries = [...html.matchAll(/<a\b[^>]*data-home-film="([^"]+)"[^>]*>/g)];
    assert.deepEqual(entries.map(m => m[1]), ids, file);
    const route = file.startsWith('en/') ? '/works/?lang=en' : '/works/';
    assert.ok(html.includes('href="' + route + '"'), file);
    for (const [link, id] of entries) {
      assert.ok(link.includes('href="' + route + '#work=' + id + '"'), file + ' ' + id);
      assert.ok(link.includes('data-open="' + id + '"'), file + ' ' + id);
    }
  }
});

test('the studio opens with the featured film and gives the lab and blog first-level navigation', () => {
  const projects = JSON.parse(read('projects.json'));
  const posts = JSON.parse(read('blog/posts.json'));
  const expectedNavigation = ['#works', '#portfolio', '#devlab', '/blog/', '#about', '#contact'];
  for (const file of ['index.html', 'en/index.html']) {
    const html = read(file);
    const nav = html.match(/<div class="dx-nav-links">([\s\S]*?)<\/div>/)?.[1] || '';
    assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1]), expectedNavigation, file);
    assert.match(nav, />DEV LAB<\/a>/);
    const sections = ['hero', 'works', 'portfolio', 'devlab', 'blog-preview', 'about', 'contact'];
    const positions = sections.map(id => html.indexOf('id="' + id + '"'));
    assert.ok(positions.every((n,i) => n >= 0 && (!i || n > positions[i - 1])), file + ' ' + positions);
    const hero = html.slice(positions[0], positions[1]);
    assert.ok(hero.includes('data-open="' + catalog.featured + '"'));
    const video = hero.match(/<video\b[^>]*>/)?.[0] || '';
    for (const attribute of ['muted', 'playsinline', 'loop', 'preload="none"', 'poster="/works/assets/posters/ink-breath.jpg"']) {
      assert.ok(video.includes(attribute), file + ' ' + attribute);
    }
    assert.doesNotMatch(video, /\bautoplay\b/);
    const preview = video.match(/data-preview="(\/works\/[^"]+\.mp4)(?:\?[^"]+)?"/)?.[1];
    assert.ok(preview && fs.statSync(path.join(root, preview)).size < 4000000, 'local muted preview for ' + file);
    assert.ok(hero.includes('id="preview-toggle"'));
    assert.ok(html.includes('id="viewer"') && html.includes('src="/works/app.js?v='));
    assert.doesNotMatch(html, /src="(?:\/?script\.js|.*?p5\.min\.js|\/?hero-art\.js)/);
    for (const id of ['studio','solutions','intro','research','work']) assert.ok(html.includes('id="' + id + '"'), id);
    assert.deepEqual([...html.matchAll(/data-project="([^"]+)"/g)].map(m => m[1]), projectIds);
    const lab = html.slice(positions[3],positions[4]);
    const devIds = source => [...source.matchAll(/data-dev="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(devIds(lab.split('<details class="lab-archive"')[0]), ['dev-17', 'dev-02', 'dev-09']);
    assert.match(lab, /DEXA Dome Lab[\s\S]+Anamorphic Sim[\s\S]+Ringsplat/);
    assert.doesNotMatch(lab, /\/Volumes\/|\/Users\/|\.(?:zip|dmg|app|mov)\b/i);
    assert.deepEqual([...lab.matchAll(/<img src="([^"]+)"/g)].map(m => m[1]), [
      '/works/assets/dome.svg', '/works/assets/anamorphic.svg', '/works/assets/ringsplat.svg'
    ]);
    const archive = lab.split('<details class="lab-archive"')[1];
    for (const id of ['dev-16', 'dev-15', 'dev-14', 'dev-13']) assert.ok(devIds(archive).includes(id));
    assert.deepEqual(devIds(lab).sort(), projects.filter(p => p.section === 'dev').map(p => p.id).sort());
    for (const p of projects.filter(p => p.section === 'dev')) {
      for (const url of [p.url,p.repo].filter(Boolean)) assert.ok(lab.includes('href="' + url + '"'), url);
    }
    const blog = html.slice(positions[4], positions[5]);
    assert.deepEqual([...blog.matchAll(/href="\/blog\/posts\/([^/]+)\/"/g)].map(m => m[1]), posts.slice(0,3).map(post => post.slug));
    for (const p of projects.filter(p => p.section === 'academy')) assert.ok(html.slice(positions[5]).includes(p.title.replace('&', '&amp;')),p.title);
    assert.match(html, /href="\/blog\/ax\/"/);
    assert.match(html, /href="mailto:deck@dexa\.art/);
    const allIds = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(allIds).size, allIds.length, 'No duplicate IDs on ' + file);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    const portrait = html.match(/<img src="\/works\/assets\/images\/artist\.jpg"[^>]*>/)?.[0] || '';
    assert.match(portrait, /width="640" height="640"/, 'Reserve portrait space before loading the Contact anchor');
    assert.ok(html.includes('id="contact-form"') && html.includes('role="alert"'));
  }
});

test('Dome Lab, Anamorphic Sim and Ringsplat lead the dev archive in that order', () => {
  const lab = JSON.parse(read('projects.json')).filter(p => p.section === 'dev');
  assert.deepEqual(lab.slice(0, 3).map(p => p.title), ['DEXA Dome Lab', 'Anamorphic Sim', 'Ringsplat']);
  assert.equal(new Set(lab.map(p => p.id)).size, lab.length);
  assert.equal(lab[1].url, '/anamorphic-sim/');
  assert.equal(lab[2].url, '/ringsplat/');
  assert.equal(lab.length, 17);
});

test('the nineteen-film catalog has valid stills, public media, sound and individual loop settings', () => {
  assert.equal(catalog.works.length, 19);
  assert.equal(new Set(catalog.order).size, 19);
  for (const work of catalog.works) {
    assert.ok(catalog.order.includes(work.id));
    assert.ok(fs.existsSync(path.join(root, work.poster)), work.poster);
    assert.match(work.video, /^https:\/\/github.com\/DECK6\/adxdeck\/releases\/download\/art-films-\d{8}(?:-resolution-of-shade|-the-habit-of-a-path|-interstice-ink|-the-length-of-neighbourhood|-residual-stress|-while-crossing-the-seasons|-seoul-in-the-making|-noosphere|-when-we-sang|-works-loops)?\/[\w-]+\.mp4$/);
    assert.equal(work.sound, true);
    assert.ok(work.description.ko && work.description.en);
  }
});

const loopEditions = [
  ['sand-pendulum', 'harmonograph', 5964, '03:18.8'],
  ['joinery', 'joinery', 1800, '01:00'],
  ['ink-breath', 'ink-breath', 1695, '00:56.5']
];

for (const [id, file, frames, clock] of loopEditions) {
  test(id + ' opens the verified loop with its exact duration and the same download in both languages', () => {
    const work = catalog.works.find(item => item.id === id);
    const url = 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261226-works-loops/' + file + '.mp4';
    assert.equal(work.video, url);
    assert.equal(work.duration * work.fps, frames);
    assert.equal(work.loop, true);
    assert.doesNotMatch(work.description.ko, /한 방향으로|지워지지 않고|60초의 입자/);
    assert.doesNotMatch(work.description.en, /in one direction/);
    const card = read('works/index.html').split('data-work="' + id + '"')[1].split('</article>')[0];
    assert.ok(card.includes(clock) && card.includes(url) && card.includes('Sound · Loop'));
    for (const [search, home, repeat] of [['', 'index.html', '심리스 루프'], ['?lang=en', 'en/index.html', 'Seamless loop']]) {
      const homeCard = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
      assert.ok(homeCard.includes(clock), home);
      const page = galleryHarness('#work=' + id, search);
      const video = page.element('#viewer-video');
      assert.equal(video.loop, true);
      assert.equal(video.muted, false);
      assert.equal(video.playCount, 0);
      assert.equal(page.element('#viewer-video-source').src, url);
      assert.equal(page.element('#download-preview').href, url);
      const specs = page.element('#viewer-specs').innerHTML;
      assert.ok(specs.includes(clock) && specs.includes(repeat));
      page.open('breath-beneath-the-tide');
      assert.equal(video.loop, false);
      page.open(id);
      assert.equal(video.loop, true);
      assert.equal(page.element('#viewer-video-source').src, url);
    }
  });
}

test('only the three revised editions use the new release', () => {
  const changed = catalog.works.filter(work => work.video.includes('-works-loops/'));
  assert.deepEqual(Array.from(changed, work => work.id).sort(), loopEditions.map(([id]) => id).sort());
});

test('public pages present artwork without an LED.ART association or private delivery links', () => {
  for (const file of ['works/index.html', 'works/works.js']) {
    assert.doesNotMatch(read(file), /LED\.ART|drive\.google|\/Volumes\/|\/Users\//i);
  }
  assert.match(read('works/index.html'), /rel="canonical" href="https:\/\/dexa.art\/works\/"/);
  assert.match(read('index.html'), /id="project-archive-grid"/);
});


test('existing portfolios remain directly visible below the featured films in both languages', () => {
  for (const file of ['index.html', 'en/index.html']) {
    const html = read(file);
    const portfolio = html.match(/<section[^>]*id="portfolio"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(portfolio, `${file}: existing portfolio must remain a visible section`);
    assert.doesNotMatch(portfolio, /<details\b|<[^>]*\shidden(?:\s|=|>)/);
    assert.ok(html.indexOf('id="portfolio"') > html.lastIndexOf('data-home-film='));
  }
  const english = read('en/index.html');
  assert.deepEqual([...english.matchAll(/data-project="([^"]+)"/g)].map(match => match[1]), projectIds);
  for (const title of ['Ultraviolet', 'le voyage dans l&#39;imagenation', 'PRECTXE', 'Afterimage of the Hand', 'Breath of Chaos', 'Christmas at the Incinerator', 'Afterglow', 'Zandari Festa']) {
    assert.ok(english.includes(title), `English portfolio retains ${title}`);
  }
});

function galleryHarness(hash = '', search = '') {
  const elements = new Map();
  const handlers = new Map();
  const nodes = [];
  const element = selector => {
    if (!elements.has(selector)) elements.set(selector, {
      innerHTML: '', textContent: '', hidden: false, open: false, playCount: 0, loadCount: 0, pauseCount: 0,
      attributes: {}, dataset: {}, style: {}, currentTime: 0,
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(name) { return this.attributes[name]; },
      removeAttribute(name) { delete this.attributes[name]; },
      pause() { this.pauseCount++; }, load() { this.loadCount++; },
      play() { this.playCount++; return Promise.resolve(); },
      showModal() { this.open = true; },
      close() { this.open = false; handlers.get(`${selector}:close`)?.(); },
      addEventListener(name, callback) { handlers.set(`${selector}:${name}`, callback); }
    });
    return elements.get(selector);
  };
  const html = read('works/index.html');
  for (const [outerHTML, id] of html.matchAll(/<div class="work-socials" data-film-socials="([^"]+)">[\s\S]*?<\/div>/g)) {
    nodes.push({ attributes: { 'data-film-socials': id }, dataset: { filmSocials: id }, outerHTML });
  }
  for (const match of html.matchAll(/<[a-z][\w-]*\b([^>]*\bdata-(?:copy|page-language|language|filter|project-count)[^>]*)>/g)) {
    const attributes = Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
    const key = attributes.id ? `#${attributes.id}` : match[0];
    const node = element(key);
    node.attributes = attributes;
    node.dataset = Object.fromEntries(Object.entries(attributes).filter(([name]) => name.startsWith('data-')).map(([name, value]) => [name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
    nodes.push(node);
  }
  element('#project-grid').innerHTML = html.match(/<div id="project-grid"[^>]*>([\s\S]*?)<\/div>\s*<template id="projects-en">/)[1];
  element('#projects-en').innerHTML = html.match(/<template id="projects-en">([\s\S]*?)<\/template>/)[1];
  element('script[type="application/ld+json"]').textContent = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const location = { hash, search, pathname: '/works/' };
  const document = {
    documentElement: { lang: 'ko' }, title: html.match(/<title>(.*?)<\/title>/)[1],
    querySelector: element,
    querySelectorAll(selector) {
      const attribute = selector.match(/^\[([^\]]+)\]$/)?.[1];
      return attribute ? nodes.filter(node => attribute in node.attributes) : [];
    },
    activeElement: null, body: { classList: { add() {}, remove() {} } },
    addEventListener(name, callback) { handlers.set(`document:${name}`, callback); }
  };
  const sandbox = {
    window: { PORTFOLIO: catalog, addEventListener(name, callback) { handlers.set(`window:${name}`, callback); } }, URLSearchParams, location, document,
    history: { replaceState(_state, _title, url) {
      const next = new URL(url, `http://localhost${location.pathname}${location.search}${location.hash}`);
      Object.assign(location, { pathname: next.pathname, search: next.search, hash: next.hash });
    } }
  };
  vm.runInNewContext(read('works/app.js'), sandbox);
  const click = (selector, dataset) => handlers.get('document:click')({ target: { closest: query => query === selector ? { dataset } : null } });
  return {
    element, location, document,
    copy(key) { return nodes.find(node => node.dataset.copy === key); },
    languageLink(locale) { return nodes.find(node => node.dataset.pageLanguage === locale); },
    open(id) { click('[data-open]', { open: id }); },
    descriptionLanguage(language) { click('[data-language]', { language }); },
    filter(filter) { click('[data-filter]', { filter }); },
    next() { handlers.get('#next-work:click')(); },
    close() { handlers.get('#close-viewer:click')(); },
    hash(value) { location.hash = value; handlers.get('window:hashchange')(); }
  };
}

test('the gallery replaces Yunseul and the whole seasonal series with the new ocean artwork', () => {
  const page = galleryHarness();
  const cards = [...page.element('#work-grid').innerHTML.matchAll(/data-work="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(cards, ['ink-breath','gyeol','sand-pendulum','breath-beneath-the-tide','nakhwa','gyeong','joinery','full-house','resolution-of-shade','the-habit-of-a-path','interstice-ink','the-length-of-neighbourhood','residual-stress','while-crossing-the-seasons','seoul-in-the-making','seoul-underside','four-days-the-forest-walked','seoul-after-the-signs','when-we-sang']);
  for (const id of ['weave','yunseul','four-seasons','spring','summer','autumn','winter']) {
    assert.ok(!catalog.works.some(w=>w.id===id));
    assert.doesNotMatch(read('works/index.html'), new RegExp('data-work="'+id+'"'));
  }
  assert.doesNotMatch(read('works/index.html'), /data-filter="seasons"/);
  page.open('breath-beneath-the-tide');
  assert.equal(page.element('#viewer-title').textContent, '수면의 호흡');
  assert.equal(page.element('#viewer-series').hidden, true);
  assert.match(page.element('#viewer-specs').innerHTML, /6144 × 2048/);
  assert.match(page.element('#viewer-specs').innerHTML, /01:30/);
  assert.equal(page.element('#viewer-video').loop, false);
  page.next();
  assert.equal(page.element('#viewer-title').textContent, '낙화');
});

test('ocean direct link waits for play and removed artwork direct links do not reopen retired films', () => {
  const page = galleryHarness('#work=breath-beneath-the-tide');
  assert.ok(page.element('#viewer-video-source').src.endsWith('/breath-beneath-the-tide.mp4'));
  assert.equal(page.element('#viewer-video').playCount, 0);
  for (const id of ['weave','yunseul','four-seasons','summer']) {
    const retired=galleryHarness('#work='+id);
    assert.equal(retired.element('#viewer').open, false);
  }
});

test('the retired Weave film is absent from public pages, metadata and both language routes', () => {
  for (const file of ['works/index.html', 'works/works.js', 'index.html', 'en/index.html']) {
    assert.doesNotMatch(read(file), /weave\.(mp4|jpg)|#work=weave|직조|Elastic Relief/);
  }
  for (const search of ['', '?lang=en']) {
    const page = galleryHarness('#work=weave', search);
    assert.equal(page.element('#viewer').open, false);
    assert.ok(!page.element('#viewer-video-source').src);
  }
});

for (const film of [
  { id: 'full-house', titles: ['만석', 'Full House'], position: '08 / 19', time: '02:30', description: [/42.*18/, /42.*18/],
    credits: /Blender.*Three\.js.*Surge XT/, next: 'resolution-of-shade', aspect: '3840 / 2160' },
  { id: 'resolution-of-shade', titles: ['그늘의 해상도', 'The Resolution of Shade'], position: '09 / 19', time: '02:30', description: [/한강/, /Han River/],
    credits: /Ableton Live.*Blender.*Three\.js/, next: 'the-habit-of-a-path', aspect: '3840 / 2160' },
  { id: 'the-habit-of-a-path', titles: ['길의 버릇', 'The Habit of a Path'], position: '10 / 19', time: '02:06', description: [/창신동.*첫눈/, /first snow.*Changsin-dong/],
    credits: /Ableton Live.*Blender.*Three\.js.*WBDS v6.*Fukuchi.*Fukuchi.*Duarte.*10\.6084\/m9\.figshare\.5722711\.v6.*CC BY 4\.0/, next: 'interstice-ink', aspect: '3840 / 2160' },
  { id: 'interstice-ink', titles: ['간극 · 먹', 'Interstice · Ink'], subtitles: ['오디오비주얼 작업', 'Audiovisual work'],
    position: '11 / 19', time: '03:12', fps: 60, description: [/타격 사이/, /between the strikes/i],
    credits: /Ableton Live.*Blender.*Three\.js/, next: 'the-length-of-neighbourhood', aspect: '6144 / 2048' }
]) {
  test(film.titles[1] + ' opens in both languages and the player adapts on navigation', () => {
    for (const [index, title] of film.titles.entries()) {
      const page = galleryHarness('#work=' + film.id, index ? '?lang=en' : '');
      const video = page.element('#viewer-video');
      const source = page.element('#viewer-video-source').src;
      assert.equal(page.element('#viewer').open, true);
      assert.equal(page.element('#viewer-title').textContent, title);
      if (film.subtitles) assert.equal(page.element('#viewer-subtitle').textContent, film.subtitles[index]);
      assert.equal(page.element('#viewer-position').textContent, film.position);
      assert.ok(source.endsWith('/' + film.id + '.mp4'));
      assert.equal(page.element('#download-preview').href, source);
      assert.equal(video.poster, '/works/assets/posters/' + film.id + '.jpg');
      assert.equal(page.element('#download-poster').href, video.poster);
      assert.equal(video.style.aspectRatio, '3840 / 2160');
      assert.equal(video.playCount, 0);
      assert.equal(video.loop, false);
      assert.equal(video.muted, false);
      assert.match(page.element('#viewer-specs').innerHTML, new RegExp('3840 × 2160.*' + (film.fps ?? 30) + ' fps.*' + film.time));
      assert.match(page.element('#viewer-description').textContent, film.description[index]);
      assert.match(page.element('#viewer-credits').textContent, film.credits);
      page.next();
      assert.equal(page.location.hash, '#work=' + film.next);
      assert.equal(video.style.aspectRatio, film.aspect);
    }
  });
}

test('The Length of Neighbourhood opens its complete bilingual loop and advances to Residual Stress', () => {
  const id = 'the-length-of-neighbourhood';
  const url = 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261226-the-length-of-neighbourhood/the-length-of-neighbourhood.mp4';
  const work = catalog.works.find(film => film.id === id);
  assert.ok(work);
  assert.equal(work.duration * work.fps, 2700);
  assert.equal(work.video, url);
  assert.equal(work.group, 'individual');
  assert.equal(work.loop, true);
  assert.equal(work.sound, true);
  for (const [search, home, title, opening, ending, loop] of [
    ['', 'index.html', '이웃의 길이', /서로의 곁을 얼마나 길게/, /가장 작은 공동의 풍경/, '심리스 루프'],
    ['?lang=en', 'en/index.html', 'The Length of Neighbourhood', /each other’s side/, /smallest landscape/, 'Seamless loop']
  ]) {
    const page = galleryHarness('#work=' + id, search);
    const video = page.element('#viewer-video');
    assert.equal(page.element('#viewer-title').textContent, title);
    assert.equal(page.element('#viewer-position').textContent, '12 / 19');
    assert.match(page.element('#viewer-description').textContent, opening);
    assert.match(page.element('#viewer-description').textContent, ending);
    assert.match(page.element('#viewer-credits').textContent, /Ableton Live.*Blender.*Three\.js/);
    const specs = page.element('#viewer-specs').innerHTML;
    assert.match(specs, /6144 × 2048.*30 fps.*01:30/);
    assert.ok(specs.includes(loop));
    assert.equal(video.style.aspectRatio, '6144 / 2048');
    assert.equal(video.poster, '/works/assets/posters/' + id + '.jpg');
    assert.equal(video.loop, true);
    assert.equal(video.muted, false);
    assert.equal(video.playCount, 0);
    assert.equal(page.element('#viewer-video-source').src, url);
    assert.equal(page.element('#download-preview').href, url);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('01:30') && card.includes(work.poster));
    page.next();
    assert.equal(page.location.hash, '#work=residual-stress');
    assert.equal(video.loop, false);
  }
});

test('Residual Stress keeps its one-way ending and complete artist statement in both languages', () => {
  const id = 'residual-stress';
  const film = catalog.works.find(work => work.id === id);
  assert.ok(film);
  assert.equal(film.duration * film.fps, 3840);
  assert.equal(film.group, 'individual');
  assert.equal(film.year, 2026);
  assert.equal(film.sound, true);
  for (const [search, home, title, closing, notice] of [
    ['', 'index.html', '잔류응력', /보이지 않는 무수한 우회/, /빠른 국소 점멸/],
    ['?lang=en', 'en/index.html', 'Residual Stress', /countless invisible detours/, /rapid local flashes/i]
  ]) {
    const page = galleryHarness('#work=' + id, search);
    assert.equal(page.element('#viewer-title').textContent, title);
    assert.equal(page.element('#viewer-position').textContent, '13 / 19');
    const video = page.element('#viewer-video');
    assert.equal(video.loop, false);
    assert.equal(video.muted, false);
    assert.equal(video.playCount, 0);
    assert.equal(video.poster, '/works/assets/posters/residual-stress.jpg');
    assert.equal(video.style.aspectRatio, '3840 / 2160');
    assert.match(page.element('#viewer-specs').innerHTML, /3840 × 2160.*24 fps.*02:40/);
    assert.equal(page.element('#viewer-video-source').src, film.video);
    assert.equal(page.element('#download-preview').href, film.video);
    assert.match(page.element('#viewer-description').textContent, closing);
    assert.match(page.element('#viewer-description').textContent, notice);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('02:40') && card.includes(film.poster));
    page.next();
    assert.equal(page.location.hash, '#work=while-crossing-the-seasons');
    assert.equal(video.loop, true);
  }
});

test('While Crossing the Seasons opens a complete bilingual 3:1 loop and advances to Seoul', () => {
  const id = 'while-crossing-the-seasons';
  const film = catalog.works.find(work => work.id === id);
  assert.ok(film);
  assert.equal(film.duration * film.fps, 2160);
  assert.equal(film.group, 'individual');
  assert.equal(film.year, 2026);
  assert.equal(film.sound, true);
  assert.equal(film.loop, true);
  for (const [search, home, title, opening, closing] of [
    ['', 'index.html', '사계를 건너는 동안', /하루.*한 해/, /이듬해/],
    ['?lang=en', 'en/index.html', 'While Crossing the Seasons', /day.*year/is, /next spring/i]
  ]) {
    const page = galleryHarness('#work=' + id, search);
    assert.equal(page.element('#viewer-title').textContent, title);
    assert.equal(page.element('#viewer-position').textContent, '14 / 19');
    assert.match(page.element('#viewer-description').textContent, opening);
    assert.match(page.element('#viewer-description').textContent, closing);
    assert.match(page.element('#viewer-specs').innerHTML, /6144 × 2048.*30 fps.*01:12/);
    const video = page.element('#viewer-video');
    assert.equal(video.loop, true);
    assert.equal(video.muted, false);
    assert.equal(video.playCount, 0);
    assert.equal(video.poster, '/works/assets/posters/' + id + '.jpg');
    assert.equal(video.style.aspectRatio, '6144 / 2048');
    assert.equal(page.element('#viewer-video-source').src, film.video);
    assert.equal(page.element('#download-preview').href, film.video);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('01:12') && card.includes(film.poster));
    page.next();
    assert.equal(page.location.hash, '#work=seoul-in-the-making');
  }
});

test('the Seoul bus film retains its full 3:2 loop and bilingual data credits before the new films', () => {
  const id = 'seoul-in-the-making';
  const film = catalog.works.find(work => work.id === id);
  assert.ok(film);
  assert.equal(film.duration * film.fps, 18000);
  assert.equal(film.group, 'individual');
  assert.equal(film.year, 2026);
  for (const [search, home, title, river] of [
    ['', 'index.html', '서울이 오는 순서', /한강/],
    ['?lang=en', 'en/index.html', 'The Order in Which Seoul Appears', /Han River/]
  ]) {
    const page = galleryHarness('#work=' + id, search);
    assert.equal(page.element('#viewer-title').textContent, title);
    assert.equal(page.element('#viewer-position').textContent, '15 / 19');
    const description = page.element('#viewer-description').textContent;
    assert.match(description, river);
    assert.match(description, /654/);
    assert.match(page.element('#viewer-credits').textContent, /Ableton Live.*Blender.*Three\.js.*T-Data/);
    assert.match(page.element('#viewer-specs').innerHTML, /3840 × 2560.*24 fps.*12:30/);
    const video = page.element('#viewer-video');
    assert.equal(video.loop, true);
    assert.equal(video.muted, false);
    assert.equal(video.playCount, 0);
    assert.equal(video.style.aspectRatio, '3840 / 2560');
    assert.equal(video.poster, '/works/assets/posters/' + id + '.jpg');
    assert.equal(page.element('#viewer-video-source').src, film.video);
    assert.equal(page.element('#download-preview').href, film.video);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('12:30') && card.includes(film.poster));
    page.next();
    assert.equal(page.location.hash, '#work=seoul-underside');
  }
});

test('Gyeol alone lists the March 2027 exhibition without changing its 2026 film date', () => {
  const ko = '서울로미디어캔버스 · 2027년 3월부터 전시 예정';
  const en = 'Seoullo Media Canvas · Exhibition scheduled from March 2027';
  const film = catalog.works.find(work => work.id === 'gyeol');
  assert.equal(film.year, 2026);
  const grid = read('works/index.html').split('id="work-grid"')[1].split('</section>')[0];
  assert.ok(grid.split('data-work="gyeol"')[1].split('</article>')[0].includes(ko));
  for (const [search, home, notice, alternate] of [
    ['', 'index.html', ko, en], ['?lang=en', 'en/index.html', en, ko]
  ]) {
    const cards = read(home).split('<!-- HOME_FILMS:START -->')[1].split('<!-- HOME_FILMS:END -->')[0];
    assert.ok(cards.split('data-home-film="gyeol"')[1].split('data-home-film=')[0].includes(notice));
    assert.equal(cards.split(notice).length, 2);
    const gyeolCard = cards.split('data-home-film="gyeol"')[1].split('</article>')[0];
    assert.match(gyeolCard, /aria-describedby="exhibition-gyeol".*id="exhibition-gyeol"/s);
    const page = galleryHarness('#work=gyeol', search);
    const gallery = page.element('#work-grid').innerHTML;
    assert.ok(gallery.split('data-work="gyeol"')[1].split('</article>')[0].includes(notice));
    assert.equal(gallery.split(notice).length, 2);
    const description = page.element('#viewer-description');
    assert.ok(description.textContent.includes(notice));
    assert.ok(description.textContent.includes(film.description[search ? 'en' : 'ko']));
    assert.match(page.element('#viewer-english').textContent, /2026$/);
    page.descriptionLanguage(search ? 'ko' : 'en');
    assert.ok(description.textContent.includes(alternate));
    assert.ok(!description.textContent.includes(notice));
    page.next();
    assert.doesNotMatch(description.textContent, /서울로미디어캔버스|Seoullo Media Canvas/);
  }
});

test('the artist question and bio follow the page language and the bio matches the Person metadata', () => {
  const { intro, introEn, bio, bioEn } = catalog.artist;
  for (const [search, question, primary, translation] of [
    ['', intro, bio, bioEn], ['?lang=en', introEn, bioEn, bio]
  ]) {
    const page = galleryHarness('#artist', search);
    const schema = JSON.parse(page.element('script[type="application/ld+json"]').textContent);
    const person = schema['@graph'].find(item => item['@type'] === 'Person');
    assert.equal(page.element('#artist-question').textContent, question);
    assert.equal(page.element('#artist-bio').textContent, primary);
    assert.equal(page.element('#artist-bio-en').textContent, translation);
    assert.equal(person.description, primary);
  }
});

test('direct English links initialize the shell, artwork player and metadata in English', () => {
  const page = galleryHarness('#work=ink-breath', '?lang=en');
  assert.equal(page.document.documentElement.lang, 'en');
  assert.equal(page.document.title, 'Media art works | Deck · DEXA');
  assert.equal(page.copy('works').innerHTML, 'Works');
  assert.match(page.element('#opening-title').innerHTML, /light and sound/);
  assert.equal(page.element('#artist-name').textContent, 'Deck');
  assert.match(page.element('#artist-bio').textContent, /^Deck is a media artist/);
  assert.match(page.element('#featured').innerHTML, /Watch full film/);
  assert.match(page.element('#work-grid').innerHTML, /Watch Harmonograph in full/);
  assert.equal(page.element('#viewer-title').textContent, 'Ink Breath');
  assert.equal(page.element('#viewer-subtitle').textContent, 'Two landscapes, one breath');
  assert.equal(page.element('#viewer-description').lang, 'en');
  assert.match(page.element('#viewer-credits').textContent, /programming by Deck/);
  assert.doesNotMatch(page.element('#viewer-credits').textContent, /[가-힣]/);
  assert.match(page.element('#viewer-specs').innerHTML, /Preview duration/);
  assert.equal(page.element('#previous-work').getAttribute('aria-label'), 'Previous work');
  assert.equal(page.element('#viewer-video').getAttribute('aria-label'), 'Ink Breath, full film, with sound');
  assert.equal(page.element('#viewer-video').playCount, 0);
  assert.match(page.copy('downloadPreview').innerHTML, /Download preview/);
  assert.equal(page.element('meta[property="og:locale"]').getAttribute('content'), 'en_US');
  const schema = JSON.parse(page.element('script[type="application/ld+json"]').textContent);
  const collection = schema['@graph'].find(item => item['@type'] === 'CollectionPage');
  assert.equal(collection.inLanguage, 'en');
  assert.equal(collection.mainEntity.itemListElement[0].item.name, 'Ink Breath');
  assert.match(collection.mainEntity.itemListElement[0].item.url, /\?lang=en#work=ink-breath$/);
});

test('page language links retain the current work and other query parameters through navigation', () => {
  const page = galleryHarness('#work=ink-breath', '?lang=en&source=review');
  assert.equal(page.languageLink('ko').href, '/works/?source=review#work=ink-breath');
  assert.equal(page.languageLink('en').getAttribute('aria-current'), 'page');
  page.next();
  assert.equal(page.element('#viewer-title').textContent, 'Gyeol — Wind over the Grass');
  assert.equal(page.languageLink('ko').href, '/works/?source=review#work=gyeol');
  assert.equal(page.languageLink('en').href, '/works/?lang=en&source=review#work=gyeol');
  page.close();
  assert.equal(page.languageLink('en').href, '/works/?lang=en&source=review');
  page.hash('#artist');
  assert.equal(page.languageLink('ko').href, '/works/?source=review#artist');
  page.hash('#projects');
  assert.equal(page.languageLink('ko').href, '/works/?source=review#projects');
});

test('description-only language changes preserve playback and the page language', () => {
  for (const search of ['', '?lang=en']) {
    const page = galleryHarness('#work=ink-breath', search);
    const video = page.element('#viewer-video');
    const source = page.element('#viewer-video-source').src;
    const projects = page.element('#project-grid').innerHTML;
    video.currentTime = 17;
    const loads = video.loadCount;
    const pauses = video.pauseCount;
    page.descriptionLanguage(search ? 'ko' : 'en');
    assert.equal(page.element('#viewer-description').lang, search ? 'ko' : 'en');
    assert.equal(page.element('#viewer-title').textContent, search ? 'Ink Breath' : '먹의 호흡');
    assert.equal(page.document.documentElement.lang, search ? 'en' : 'ko');
    assert.equal(video.currentTime, 17);
    assert.equal(video.loadCount, loads);
    assert.equal(video.pauseCount, pauses);
    assert.equal(page.element('#viewer-video-source').src, source);
    assert.equal(page.element('#project-grid').innerHTML, projects);
  }
});

test('Korean remains the default and English filters keep the nineteen-work order and file durations', () => {
  const korean = galleryHarness('#work=gyeol', '?lang=unknown');
  assert.equal(korean.document.documentElement.lang, 'ko');
  assert.equal(korean.element('#viewer-title').textContent, '결');
  assert.equal(korean.copy('works').innerHTML, '작품');
  const english = galleryHarness('', '?lang=en');
  english.filter('confluence');
  const cards = [...english.element('#work-grid').innerHTML.matchAll(/data-work="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(cards, ['gyeol', 'nakhwa']);
  assert.equal(english.element('#filter-count').textContent, '02 FILMS');
  assert.deepEqual(Array.from(catalog.order, id => {
    const work = catalog.works.find(work => work.id === id);
    return [id, work.duration];
  }), [['ink-breath',56.5],['gyeol',60],['sand-pendulum',198.8],['breath-beneath-the-tide',90],['nakhwa',60],['gyeong',60],['joinery',60],['full-house',150],['resolution-of-shade',150],['the-habit-of-a-path',126],['interstice-ink',192],['the-length-of-neighbourhood',90],['residual-stress',160],['while-crossing-the-seasons',72],['seoul-in-the-making',750],['seoul-underside',120],['four-days-the-forest-walked',180],['seoul-after-the-signs',450],['when-we-sang',120]]);
  assert.match(english.copy('collectionContext').innerHTML, /current preview files/);
  assert.match(read('works/index.html'), /<source id="viewer-video-source" type="video\/mp4">/);
});

test('both gallery languages display all nine homepage projects separately from the nineteen films', () => {
  for (const search of ['', '?lang=en']) {
    const page = galleryHarness('', search);
    const projects = page.element('#project-grid').innerHTML;
    assert.deepEqual([...projects.matchAll(/data-project="([^"]+)"/g)].map(match => match[1]), projectIds);
    assert.doesNotMatch(projects, /<details\b|<[^>]*\shidden(?:\s|=|>)/);
    assert.equal(page.element('#filter-count').textContent, '19 FILMS');
    assert.equal((page.element('#work-grid').innerHTML.match(/data-work=/g) || []).length, 19);
    const beforeFilter = projects;
    page.filter('confluence');
    assert.equal(page.element('#project-grid').innerHTML, beforeFilter);
    if (search) {
      assert.equal(page.copy('projects').innerHTML, 'Exhibitions & Projects');
      assert.match(projects, /le voyage dans l&#39;imagenation/);
      assert.match(projects, /single-channel pilot exhibition at 458 Gallery/);
      assert.match(projects, /Afterglow/);
      assert.match(projects, /permanent installation at Bucheon Art Bunker B39/);
      assert.match(projects, /Zandari Festa/);
      assert.match(projects, /Role: Creative direction/);
      assert.doesNotMatch(projects, /[가-힣]/);
      assert.match(page.element('meta[name="description"]').getAttribute('content'), /19 films and 9 exhibitions and projects/);
    } else {
      assert.equal(page.copy('projects').innerHTML, '전시·프로젝트');
      assert.match(projects, /상상유랑/);
      assert.match(projects, /잔광/);
      assert.match(projects, /잔다리페스타/);
    }
  }
  const html = read('works/index.html');
  assert.match(html, /<a href="#projects"><span data-copy="projects">/);
  assert.match(html, /미디어아트 영상 19편과 전시·프로젝트 9개/);
});

test('English titles retain existing artist wording without repeating their subtitles', () => {
  const page = galleryHarness('', '?lang=en');
  for (const id of ['gyeol', 'gyeong']) {
    const work = catalog.works.find(work => work.id === id);
    page.open(id);
    assert.equal(page.element('#viewer-title').textContent, work.titleEn);
    assert.equal(page.element('#viewer-subtitle').textContent, '');
    const card = page.element('#work-grid').innerHTML.match(new RegExp(`<article class="work-card" data-work="${id}">([\\s\\S]*?)</article>`))[1];
    assert.doesNotMatch(card, /class="card-subtitle"/);
    const korean = galleryHarness('#work=' + id);
    assert.equal(korean.element('#viewer-subtitle').textContent, work.subtitle);
  }
});

test('Sumgyeol leads the project archive with an Everyday I Fall in Love cover and a localized detail link', () => {
  const project = JSON.parse(read('projects.json')).find(entry => entry.id === 'project-09');
  assert.ok(project);
  assert.equal(project.title, '숨결');
  assert.equal(project.image, 'works/sumgyeol/posters/05.jpg');
  assert.match(project.description, /하이진재즈블렌드 제 2회 정기 발표회.*함께 호흡하는 재즈의 숨결.*무대 아트 전반을 담당/);
  assert.equal(project.url, '/works/sumgyeol/');
  assert.ok(read('index.html').includes('href="' + project.url + '"'));
  for (const [locale, search, detail] of [['ko', '', '/works/sumgyeol/'], ['en', '?lang=en', '/works/sumgyeol/en/']]) {
    const markup = galleryHarness('', search).element('#project-grid').innerHTML;
    const first = markup.match(/<article[^>]*data-project="project-09"[\s\S]*?<\/article>/)?.[0];
    assert.ok(first, locale);
    assert.ok(first.includes('src="/' + project.image + '"'));
    assert.ok(first.split('href="' + detail + '"').length >= 3, 'cover and text should open the project');
    assert.match(first, search ? /14 highlights/ : /14곡 하이라이트/);
    if (search) assert.ok(read('en/index.html').includes('href="' + detail + '"'));
  }
});

test('both stage-art pages present 14 ordered films, native links and an accessible song 05 player', () => {
  for (const lang of ['ko', 'en']) {
    const prefix = lang === 'ko' ? 'works/sumgyeol/' : 'works/sumgyeol/en/';
    const html = read(prefix + 'index.html');
    assert.ok(html.includes('<html lang="' + lang + '">'));
    assert.ok(html.includes('rel="canonical" href="https://dexa.art/' + prefix + '"'));
    assert.ok(read('sitemap.xml').includes('<loc>https://dexa.art/' + prefix + '</loc>'));
    assert.match(html, lang === 'ko' ? /함께 호흡하는 재즈의 숨결/ : /The Breath of Jazz/);
    assert.match(html, lang === 'ko' ? /무대 아트 전반/ : /stage art/i);
    assert.match(html, /Everyday I Fall in Love/);
    assert.match(html, /<video[^>]*controls[^>]*playsinline[^>]*preload="none"[^>]*poster="\/works\/sumgyeol\/posters\/05.jpg"/);
    assert.match(html, /<source[^>]*sumgyeol-05\.mp4" type="video\/mp4">/);
    const items = [...html.matchAll(/<a\b[^>]*data-song="(\d\d)"[^>]*>[\s\S]*?<\/a>/g)];
    assert.deepEqual(items.map(m => m[1]), Array.from({ length: 14 }, (_, i) => String(i + 1).padStart(2, '0')));
    for (const [card, id] of items) {
      assert.ok(card.includes('href="https://github.com/DECK6/adxdeck/releases/download/stage-art-sumgyeol-20261219/sumgyeol-' + id + '.mp4"'));
      assert.ok(card.includes('src="/works/sumgyeol/posters/' + id + '.jpg"'));
      assert.ok(fs.statSync(path.join(root, 'works/sumgyeol/posters', id + '.jpg')).size > 1000);
    }
    assert.match(items[4][0], /Everyday I Fall in Love/);
    assert.doesNotMatch(html, /\/Volumes\/|workers\.dev|\.mov\b|\.pdf\b|weave\.mp4|<video[^>]*autoplay/i);
    if (lang === 'en') assert.doesNotMatch(html, /[가-힣]/);
  }
});


test('three full-length data films keep their composition, titles, credits and playback order', () => {
  const films = [
    ['seoul-underside', '서울의 뒷면', 'The Underside of Seoul', 30, '02:00', false, '서울교통공사', 'Seoul Metro'],
    ['four-days-the-forest-walked', '숲이 걸은 나흘', 'Four Days the Forest Walked', 30, '03:00', true, '뉴욕시 공원국', 'NYC Parks'],
    ['seoul-after-the-signs', '서울식당가', 'Seoul, After the Signs', 50, '07:30', true, '서울특별시', 'Seoul Metropolitan Government']
  ];
  for (const english of [false, true]) {
    const page = galleryHarness('#work=seoul-underside', english ? '?lang=en' : '');
    const home = read(english ? 'en/index.html' : 'index.html');
    for (const [i, [id, ko, en, fps, duration, loop, source, sourceEn]] of films.entries()) {
      const title = english ? en : ko;
      const video = page.element('#viewer-video');
      assert.equal(page.location.hash, '#work=' + id);
      assert.equal(page.element('#viewer-title').textContent, title);
      assert.equal(page.element('#viewer-position').textContent, (16 + i) + ' / 19');
      assert.ok(page.element('#viewer-credits').textContent.includes(english ? sourceEn : source));
      assert.match(page.element('#viewer-credits').textContent, /Ableton Live.*Blender.*Three\.js/);
      assert.match(page.element('#viewer-specs').innerHTML, new RegExp('3840 × 2160.*' + fps + ' fps.*' + duration));
      assert.equal(video.style.aspectRatio, '3840 / 2160');
      assert.equal(video.loop, loop);
      assert.equal(video.muted, false);
      assert.equal(video.poster, '/works/assets/posters/' + id + '.jpg');
      const url = 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261229-noosphere/' + id + '.mp4';
      assert.equal(page.element('#viewer-video-source').src, url);
      assert.equal(page.element('#download-preview').href, url);
      const card = home.split('data-home-film="' + id + '"')[1].split('</a>')[0];
      assert.ok(card.includes(title) && card.includes(duration) && card.includes(video.poster));
      page.next();
    }
    assert.equal(page.location.hash, '#work=when-we-sang');
  }
});

test('When We Sang closes the collection with the bilingual artist note and a two-minute film', () => {
  const url = 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261230-when-we-sang/when-we-sang.mp4';
  for (const english of [false, true]) {
    const page = galleryHarness('#work=when-we-sang', english ? '?lang=en' : '');
    const title = english ? 'When We Sang' : '우리가 노래하던 날';
    assert.equal(page.element('#viewer-position').textContent, '19 / 19');
    assert.equal(page.element('#viewer-title').textContent, title);
    const note = page.element('#viewer-description').textContent;
    assert.ok(note.includes('5,483') && note.includes(english ? 'a seat in the audience' : '객석 한 자리'));
    assert.match(page.element('#viewer-credits').textContent, /Ableton Live.*Blender.*Three\.js.*Metal/);
    assert.match(page.element('#viewer-specs').innerHTML, /3840 × 2160.*24 fps.*02:00/);
    const video = page.element('#viewer-video');
    assert.equal(video.style.aspectRatio, '3840 / 2160');
    assert.equal(video.loop, false);
    assert.equal(video.muted, false);
    assert.equal(video.poster, '/works/assets/posters/when-we-sang.jpg');
    assert.equal(page.element('#viewer-video-source').src, url);
    assert.equal(page.element('#download-preview').href, url);
    const home = read(english ? 'en/index.html' : 'index.html');
    const card = home.split('data-home-film="when-we-sang"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('02:00') && card.includes(video.poster));
    page.next();
    assert.equal(page.location.hash, '#work=ink-breath');
  }
});

function socialUrls(markup) {
  const row = markup.match(/<div class="work-socials"[^>]*>([\s\S]*?)<\/div>/)?.[1] || '';
  return [...row.matchAll(/<a ([^>]+)>([\s\S]*?)<\/a>/g)].map(([, attrs, content]) => {
    const url = attrs.match(/href="([^"]+)"/)[1];
    const names = { 'www.youtube.com': 'YouTube', 'www.instagram.com': 'Instagram',
      'www.linkedin.com': 'LinkedIn', 'www.threads.com': 'Threads' };
    const name = names[new URL(url).hostname];
    assert.ok(name, url);
    assert.match(attrs, /target="_blank"/);
    assert.match(attrs, /rel="noopener noreferrer"/);
    assert.match(attrs, new RegExp('aria-label="' + name + ' · [^"]+"'));
    assert.match(content, /<svg [^>]*aria-hidden="true"[^>]*>/);
    assert.ok(content.includes('href="#social-' + name.toLowerCase() + '"'), url);
    assert.equal(content.replace(/<[^>]+>/g, '').trim(), name);
    return url;
  });
}

test('social links point to the film posts on both homes and the standalone gallery', () => {
  const newest = catalog.works.find(work => work.id === 'when-we-sang');
  assert.deepEqual(Array.from(newest.social || []), [
    'https://www.youtube.com/watch?v=qF2BHRS4LeE',
    'https://www.instagram.com/dexaart/reel/DhjVWM-hmfS/',
    'https://www.linkedin.com/feed/update/urn:li:activity:7543830928503029760/',
    'https://www.threads.com/@dexaart/post/DhjVBsAmbnw'
  ]);
  assert.ok(catalog.works.find(work => work.id === 'ink-breath').social.includes('https://www.instagram.com/dexaart/reel/DfKEqzKBpFl/'));
  const projects = JSON.parse(read('projects.json')).filter(p => p.section === 'work');
  for (const file of ['works/index.html', 'index.html', 'en/index.html']) {
    const html = read(file);
    assert.equal((html.match(/<symbol id="social-/g) || []).length, 4);
    assert.equal((html.match(/id="viewer-socials"/g) || []).length, 1);
    const cards = [...html.matchAll(/<article\b[\s\S]*?<\/article>/g)].map(m => m[0]);
    for (const film of catalog.works) {
      const attr = file === 'works/index.html' ? 'data-work' : 'data-home-film';
      const card = cards.find(s => s.includes(attr + '="' + film.id + '"'));
      assert.deepEqual(socialUrls(card), Array.from(film.social || []), file + ' ' + film.id);
      assert.doesNotMatch(card, /<a [^>]*data-open=[^>]*>(?:(?!<\/a>)[\s\S])*work-socials/);
    }
    for (const project of projects) {
      const card = cards.find(s => s.includes('data-project="' + project.id + '"'));
      assert.deepEqual(socialUrls(card), (project.links || []).map(link => link.url), file + ' ' + project.id);
      if (project.id === 'project-08') {
        assert.match(card, /aria-label="YouTube · [^"]*Official Music Video"/);
        assert.match(card, /aria-label="YouTube · [^"]*Psytechnographer"/);
      }
    }
  }
});

test('social links stay with their film across filters, languages and viewer navigation', () => {
  const expected = id => Array.from(catalog.works.find(f => f.id === id).social || []);
  for (const lang of ['', '?lang=en']) {
    const page = galleryHarness('#work=when-we-sang', lang);
    const links = () => socialUrls(page.element('#viewer-socials').innerHTML);
    assert.ok(links().includes('https://www.youtube.com/watch?v=qF2BHRS4LeE'));
    assert.deepEqual(socialUrls(page.element('#featured').innerHTML), expected(catalog.featured));
    page.next();
    assert.deepEqual(links(), expected(ids[0]));
    for (const film of catalog.works) {
      page.open(film.id);
      assert.deepEqual(links(), expected(film.id), film.id);
      if (!film.social?.length) assert.equal(page.element('#viewer-socials').innerHTML, '');
    }
    for (const filter of ['confluence', 'individual', 'all']) {
      page.filter(filter);
      const grid = page.element('#work-grid').innerHTML;
      const posted = catalog.works.filter(f => (filter === 'all' || f.group === filter) && f.social?.length);
      assert.equal((grid.match(/data-film-socials=/g) || []).length, posted.length);
      for (const film of posted) assert.ok(grid.includes('data-film-socials="' + film.id + '"'));
    }
  }
});
