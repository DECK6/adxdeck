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
      assert.ok(link.includes('href="' + filmPath(id, file.startsWith('en/')) + '"'), file + ' ' + id);
      assert.doesNotMatch(link, /data-open=/);
    }
  }
});

test('the studio opens with the featured film and gives the lab and blog first-level navigation', () => {
  const projects = JSON.parse(read('projects.json'));
  const posts = JSON.parse(read('blog/posts.json'));
  for (const file of ['index.html', 'en/index.html']) {
    const about = file.startsWith('en/') ? '/about-deck.html?lang=en' : '/about-deck.html';
    const expectedNavigation = ['#works', '#portfolio', '#devlab', '/blog/', about, '#contact'];
    const html = read(file);
    const nav = html.match(/<div class="dx-nav-links">([\s\S]*?)<\/div>/)?.[1] || '';
    assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1]), expectedNavigation, file);
    assert.match(nav, />DEV LAB<\/a>/);
    const sections = ['hero', 'works', 'portfolio', 'devlab', 'blog-preview', 'about', 'contact'];
    const positions = sections.map(id => html.indexOf('id="' + id + '"'));
    assert.ok(positions.every((n,i) => n >= 0 && (!i || n > positions[i - 1])), file + ' ' + positions);
    const hero = html.slice(positions[0], positions[1]);
    assert.ok(hero.includes('href="' + filmPath(catalog.featured, file.startsWith('en/')) + '"'));
    const video = hero.match(/<video\b[^>]*>/)?.[0] || '';
    for (const attribute of ['muted', 'playsinline', 'loop', 'preload="none"', 'poster="/works/assets/posters/ink-breath.jpg"']) {
      assert.ok(video.includes(attribute), file + ' ' + attribute);
    }
    assert.doesNotMatch(video, /\bautoplay\b/);
    const preview = video.match(/data-preview="(\/works\/[^"]+\.mp4)(?:\?[^"]+)?"/)?.[1];
    assert.ok(preview && fs.statSync(path.join(root, preview)).size < 4000000, 'local muted preview for ' + file);
    assert.ok(hero.includes('id="preview-toggle"'));
    assert.ok(!html.includes('id="viewer"') && html.includes('src="/works/app.js?v='));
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

test('the eighteen-film catalog has valid stills, public media, sound and individual loop settings', () => {
  assert.equal(catalog.works.length, 18);
  assert.equal(new Set(catalog.order).size, 18);
  for (const work of catalog.works) {
    assert.ok(catalog.order.includes(work.id));
    assert.ok(fs.existsSync(path.join(root, work.poster)), work.poster);
    assert.match(work.video, /^https:\/\/github.com\/DECK6\/adxdeck\/releases\/download\/art-films-\d{8}(?:-resolution-of-shade|-the-habit-of-a-path|-interstice-ink|-the-length-of-neighbourhood|-residual-stress|-while-crossing-the-seasons|-seoul-in-the-making|-when-we-sang|-night|-hangang-skyline-zone|-works-loops)?\/[\w-]+\.mp4$/);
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
    assert.ok(card.includes(clock) && card.includes(filmPath(id, false)) && card.includes('Sound · Loop'));
    for (const [search, home, repeat] of [['', 'index.html', '심리스 루프'], ['?lang=en', 'en/index.html', 'Seamless loop']]) {
      const homeCard = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
      const page = readFilm(id, Boolean(search));
      assert.equal(page.loop, true);
      assert.equal(page.source, url);
      assert.equal(page.download, url);
      assert.ok(page.specs.includes(clock) && page.specs.includes(repeat));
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

function filmPath(id, english) {
  return '/works/' + id + (english ? '/en/' : '/');
}

// Assert what a visitor actually receives, independently of the template renderer.
function readFilm(id, english = false) {
  const html = read(filmPath(id, english) + 'index.html');
  const text = value => value.replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  const tag = html.match(/<video id="film"[^>]*>/)[0];
  const notes = Object.fromEntries(Array.from(html.matchAll(/<p data-note="(\w+)"[^>]*>([\s\S]*?)<\/p>/g),
    ([, lang, note]) => [lang, text(note)]));
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.equal(url, 'https://dexa.art' + filmPath(id, english));
  assert.doesNotMatch(tag, /\b(?:autoplay|muted)\b/);
  assert.ok(html.includes('data-note="' + (english ? 'en" lang="en">' : 'ko" lang="ko">')));
  return {
    html, notes, description: notes[english ? 'en' : 'ko'],
    title: text(html.match(/<h1 id="work-title">([^<]+)</)[1]),
    subtitle: text(html.match(/<p class="subtitle">([^<]+)</)?.[1] || ''),
    position: html.match(/<span class="position">([^<]+)</)[1],
    specs: html.match(/<dl id="film-specs"[^>]*>(.*?)<\/dl>/)[1],
    credits: text(html.match(/<aside class="credits">[\s\S]*?<p>([\s\S]*?)<\/p>/)[1]),
    source: html.match(/<source src="([^"]+)" type="video\/mp4">/)[1],
    poster: tag.match(/poster="([^"]+)"/)[1],
    download: html.match(/href="([^"]+)" download="[^"]+-preview.mp4"/)[1],
    image: html.match(/href="([^"]+)" download="[^"]+-still.jpg"/)[1],
    aspectRatio: html.match(/style="--ratio:([^"]+)"/)[1],
    loop: /\bloop\b/.test(tag),
    next: html.match(/rel="next" href="([^"]+)"/)[1]
  };
}

function projectGrid(english) {
  const markup = read('works/index.html');
  return english ? markup.split('<template id="projects-en">')[1].split('</template>')[0]
    : markup.split('id="project-grid"')[1].split('<template')[0];
}

test('the gallery replaces Yunseul and the whole seasonal series with the new ocean artwork', () => {
  const cards = [...read('works/index.html').matchAll(/data-work="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(cards, ['ink-breath','gyeol','sand-pendulum','breath-beneath-the-tide','nakhwa','gyeong','joinery','full-house','resolution-of-shade','the-habit-of-a-path','interstice-ink','the-length-of-neighbourhood','residual-stress','while-crossing-the-seasons','seoul-in-the-making','when-we-sang','a-reserve-of-night','hangang-skyline-zone']);
  for (const id of ['weave','yunseul','four-seasons','spring','summer','autumn','winter']) {
    assert.ok(!catalog.works.some(w=>w.id===id));
    assert.doesNotMatch(read('works/index.html'), new RegExp('data-work="'+id+'"'));
  }
  assert.doesNotMatch(read('works/index.html'), /data-filter="seasons"/);
  const ocean = readFilm('breath-beneath-the-tide');
  assert.equal(ocean.title, '수면의 호흡');
  assert.match(ocean.specs, /6144 × 2048.*01:30/);
  assert.equal(ocean.loop, false);
  assert.ok(ocean.source.endsWith('/breath-beneath-the-tide.mp4'));
  assert.equal(ocean.next, '/works/nakhwa/');
});

test('the retired Weave film is absent from public pages and metadata', () => {
  for (const file of ['works/index.html', 'works/works.js', 'index.html', 'en/index.html']) {
    assert.doesNotMatch(read(file), /weave\.(mp4|jpg)|#work=weave|직조|Elastic Relief/);
  }
});

for (const film of [
  { id: 'full-house', titles: ['만석', 'Full House'], position: '08 / 18', time: '02:30', description: [/42.*18/, /42.*18/],
    credits: /Blender.*Three\.js.*Surge XT/, next: 'resolution-of-shade', aspect: '3840 / 2160' },
  { id: 'resolution-of-shade', titles: ['그늘의 해상도', 'The Resolution of Shade'], position: '09 / 18', time: '02:30', description: [/한강/, /Han River/],
    credits: /Ableton Live.*Blender.*Three\.js/, next: 'the-habit-of-a-path', aspect: '3840 / 2160' },
  { id: 'the-habit-of-a-path', titles: ['길의 버릇', 'The Habit of a Path'], position: '10 / 18', time: '02:06', description: [/창신동.*첫눈/, /first snow.*Changsin-dong/],
    credits: /Ableton Live.*Blender.*Three\.js.*WBDS v6.*Fukuchi.*Fukuchi.*Duarte.*10\.6084\/m9\.figshare\.5722711\.v6.*CC BY 4\.0/, next: 'interstice-ink', aspect: '3840 / 2160' },
  { id: 'interstice-ink', titles: ['간극 · 먹', 'Interstice · Ink'], subtitles: ['오디오비주얼 작업', 'Audiovisual work'],
    position: '11 / 18', time: '03:12', fps: 60, description: [/타격 사이/, /between the strikes/i],
    credits: /Ableton Live.*Blender.*Three\.js/, next: 'the-length-of-neighbourhood', aspect: '6144 / 2048' }
]) {
  test(film.titles[1] + ' opens in both languages and the player adapts on navigation', () => {
    for (const [index, title] of film.titles.entries()) {
      const english = Boolean(index);
      const page = readFilm(film.id, english);
      const source = page.source;
      assert.equal(page.title, title);
      if (film.subtitles) assert.equal(page.subtitle, film.subtitles[index]);
      assert.equal(page.position, film.position);
      assert.ok(source.endsWith('/' + film.id + '.mp4'));
      assert.equal(page.download, source);
      assert.equal(page.poster, '/works/assets/posters/' + film.id + '.jpg');
      assert.equal(page.image, page.poster);
      assert.equal(page.aspectRatio, '3840 / 2160');
      assert.equal(page.loop, false);
      assert.match(page.specs, new RegExp('3840 × 2160.*' + (film.fps ?? 30) + ' fps.*' + film.time));
      assert.match(page.description, film.description[index]);
      assert.match(page.credits, film.credits);
      assert.equal(page.next, filmPath(film.next, english));
      assert.equal(readFilm(film.next, english).aspectRatio, film.aspect);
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
    const english = Boolean(search);
    const page = readFilm(id, english);
    assert.equal(page.title, title);
    assert.equal(page.position, '12 / 18');
    assert.match(page.description, opening);
    assert.match(page.description, ending);
    assert.match(page.credits, /Ableton Live.*Blender.*Three\.js/);
    const specs = page.specs;
    assert.match(specs, /6144 × 2048.*30 fps.*01:30/);
    assert.ok(specs.includes(loop));
    assert.equal(page.aspectRatio, '6144 / 2048');
    assert.equal(page.poster, '/works/assets/posters/' + id + '.jpg');
    assert.equal(page.loop, true);
    assert.equal(page.source, url);
    assert.equal(page.download, url);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('01:30') && card.includes(work.poster));
    assert.equal(page.next, filmPath('residual-stress', english));
    assert.equal(readFilm('residual-stress', english).loop, false);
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
    const english = Boolean(search);
    const page = readFilm(id, english);
    assert.equal(page.title, title);
    assert.equal(page.position, '13 / 18');
    assert.equal(page.loop, false);
    assert.equal(page.poster, '/works/assets/posters/residual-stress.jpg');
    assert.equal(page.aspectRatio, '3840 / 2160');
    assert.match(page.specs, /3840 × 2160.*24 fps.*02:40/);
    assert.equal(page.source, film.video);
    assert.equal(page.download, film.video);
    assert.match(page.description, closing);
    assert.match(page.description, notice);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('02:40') && card.includes(film.poster));
    assert.equal(page.next, filmPath('while-crossing-the-seasons', english));
    assert.equal(readFilm('while-crossing-the-seasons', english).loop, true);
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
    const english = Boolean(search);
    const page = readFilm(id, english);
    assert.equal(page.title, title);
    assert.equal(page.position, '14 / 18');
    assert.match(page.description, opening);
    assert.match(page.description, closing);
    assert.match(page.specs, /6144 × 2048.*30 fps.*01:12/);
    assert.equal(page.loop, true);
    assert.equal(page.poster, '/works/assets/posters/' + id + '.jpg');
    assert.equal(page.aspectRatio, '6144 / 2048');
    assert.equal(page.source, film.video);
    assert.equal(page.download, film.video);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('01:12') && card.includes(film.poster));
    assert.equal(page.next, filmPath('seoul-in-the-making', english));
  }
});

test('the Seoul bus film retains its full 3:2 loop and bilingual data credits before When We Sang', () => {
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
    const english = Boolean(search);
    const page = readFilm(id, english);
    assert.equal(page.title, title);
    assert.equal(page.position, '15 / 18');
    const description = page.description;
    assert.match(description, river);
    assert.match(description, /654/);
    assert.match(page.credits, /Ableton Live.*Blender.*Three\.js.*T-Data/);
    assert.match(page.specs, /3840 × 2560.*24 fps.*12:30/);
    assert.equal(page.loop, true);
    assert.equal(page.aspectRatio, '3840 / 2560');
    assert.equal(page.poster, '/works/assets/posters/' + id + '.jpg');
    assert.equal(page.source, film.video);
    assert.equal(page.download, film.video);
    const card = read(home).split('data-home-film="' + id + '"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('12:30') && card.includes(film.poster));
    assert.equal(page.next, filmPath('when-we-sang', english));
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
    const page = readFilm('gyeol', Boolean(search));
    assert.ok(page.description.includes(notice));
    assert.ok(page.description.includes(film.description[search ? 'en' : 'ko']));
    assert.match(page.html, /class="category"[^>]*>FILM <span><\/span> 2026/);
    assert.ok(page.notes[search ? 'ko' : 'en'].includes(alternate));
    assert.doesNotMatch(readFilm('sand-pendulum', Boolean(search)).description, /서울로미디어캔버스|Seoullo Media Canvas/);
  }
});

test('only the three AICon films credit their completed SEOULCON 2026 exhibition in both languages', () => {
  const selected = ['full-house', 'resolution-of-shade', 'the-habit-of-a-path'];
  const credit = 'SEOULCON 2026 (AICon at DDP)';
  const gallery = read('works/index.html');
  for (const [locale, home] of [['ko', 'index.html'], ['en', 'en/index.html']]) {
    assert.deepEqual(ids.filter(id => catalog.works.find(work => work.id === id).exhibition?.[locale].includes('AICon')), selected);
    const cards = read(home).split('<!-- HOME_FILMS:START -->')[1].split('<!-- HOME_FILMS:END -->')[0];
    assert.equal(cards.split('AICon').length - 1, selected.length);
    for (const id of selected) {
      const work = catalog.works.find(item => item.id === id);
      const card = gallery.split('data-work="' + id + '"')[1].split('</article>')[0];
      assert.equal(work.exhibition[locale], credit, id);
      assert.ok(card.includes('aria-describedby="exhibition-' + id + '"'), id);
      const notice = 'id="exhibition-' + id + '">' + credit + '</span>';
      assert.ok(card.includes(notice), id);
      assert.ok(cards.split('data-home-film="' + id + '"')[1].split('</article>')[0].includes(notice), id);
      const film = readFilm(id, locale === 'en');
      assert.equal(film.description.split('\n')[0], credit);
      assert.ok(film.description.includes(work.description[locale]));
      assert.equal(film.source, work.video);
    }
  }
});

test('Works places Development immediately before Exhibitions in both navigation and reading order', () => {
  const html = read('works/index.html');
  const nav = html.match(/<nav class="portfolio-sections"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const order = ['works', 'development', 'projects'];
  assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(match => match[1]), order);
  const sections = [...html.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(sections.slice(sections.indexOf('works')), [...order, 'artist', 'collaboration']);
});

test('Works lists both exhibited development tools with their shows and working demos', () => {
  const html = read('works/index.html');
  assert.match(html, /href="#development"><span data-copy="development">개발<\/span><span class="mono">02<\/span>/);
  const section = html.split('id="development"')[1].split('</section>')[0];
  const tools = JSON.parse(read('projects.json')).filter(item => ['dev-02', 'dev-09'].includes(item.id));
  for (const en of [false, true]) {
    const grid = en ? section.split('<template id="development-en">')[1].split('</template>')[0]
      : section.split('id="development-grid"')[1].split('<template')[0];
    assert.deepEqual([...grid.matchAll(/data-dev="([^"]+)"/g)].map(m => m[1]), ['dev-02', 'dev-09']);
    if (en) assert.doesNotMatch(grid, /[가-힣]/);
    for (const tool of tools) {
      const card = grid.split('data-dev="' + tool.id + '"')[1].split('</article>')[0];
      assert.ok(card.includes(tool.title) && card.includes(en ? tool.descriptionEn : tool.description));
      assert.ok(card.includes('href="' + tool.url + '"') && fs.existsSync(path.join(root, tool.url, 'index.html')));
      assert.ok(fs.existsSync(path.join(root, card.match(/<img src="([^"]+)"/)[1])));
      assert.ok(card.includes(en ? 'Exhibited at' : '전시 이력'));
      for (const name of ['KOCCA AI CREATOR SHOWCASE (COEX)', 'KAIST CTSCAPE 2026 × G-Artience']) {
        assert.equal(card.split(name).length - 1, 1, tool.title + ' · ' + name);
      }
    }
  }
});

test('the artist question and bio match the gallery and its Person metadata', () => {
  const html = read('works/index.html');
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const person = schema['@graph'].find(item => item['@type'] === 'Person');
  assert.ok(html.includes(catalog.artist.intro));
  assert.ok(html.includes(catalog.artist.bio));
  assert.ok(html.includes(catalog.artist.bioEn));
  assert.equal(person.description, catalog.artist.bio);
});

test('the eighteen films keep their order and exact durations', () => {
  assert.deepEqual(Array.from(catalog.order, id => {
    const work = catalog.works.find(work => work.id === id);
    return [id, work.duration];
  }), [['ink-breath',56.5],['gyeol',60],['sand-pendulum',198.8],['breath-beneath-the-tide',90],['nakhwa',60],['gyeong',60],['joinery',60],['full-house',150],['resolution-of-shade',150],['the-habit-of-a-path',126],['interstice-ink',192],['the-length-of-neighbourhood',90],['residual-stress',160],['while-crossing-the-seasons',72],['seoul-in-the-making',750],['when-we-sang',120],['a-reserve-of-night',60],['hangang-skyline-zone',96]]);
});

test('both gallery languages have nine projects separate from the eighteen films', () => {
  for (const search of ['', '?lang=en']) {
    const projects = projectGrid(Boolean(search));
    assert.deepEqual([...projects.matchAll(/data-project="([^"]+)"/g)].map(match => match[1]), projectIds);
    if (search) {
      assert.match(projects, /le voyage dans l&#39;imagenation/);
      assert.match(projects, /single-channel pilot exhibition at 458 Gallery/);
      assert.match(projects, /Afterglow/);
      assert.match(projects, /permanent installation at Bucheon Art Bunker B39/);
      assert.match(projects, /Zandari Festa/);
      assert.match(projects, /Role: Creative direction/);
      assert.doesNotMatch(projects, /[가-힣]/);
    } else {
      assert.match(projects, /상상유랑/);
      assert.match(projects, /잔광/);
      assert.match(projects, /잔다리페스타/);
    }
  }
  const html = read('works/index.html');
  assert.match(html, /<a href="#projects"><span data-copy="projects">/);
  assert.match(html, /미디어아트 영상 18편과 전시·프로젝트 9개/);
});

test('English artwork titles retain the artist wording without repeating their subtitles', () => {
  for (const id of ['gyeol', 'gyeong']) {
    const work = catalog.works.find(work => work.id === id);
    assert.equal(readFilm(id, true).title, work.titleEn);
    assert.equal(readFilm(id, true).subtitle, '');
    assert.equal(readFilm(id).subtitle, work.subtitle);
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
    const markup = projectGrid(Boolean(search));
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


test('When We Sang opens with the bilingual artist note and a two-minute film', () => {
  const url = 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261230-when-we-sang/when-we-sang.mp4';
  for (const english of [false, true]) {
    const page = readFilm('when-we-sang', english);
    const title = english ? 'When We Sang' : '우리가 노래하던 날';
    assert.equal(page.position, '16 / 18');
    assert.equal(page.title, title);
    const note = page.description;
    assert.ok(note.includes('5,483') && note.includes(english ? 'a seat in the audience' : '객석 한 자리'));
    assert.match(page.credits, /Ableton Live.*Blender.*Three\.js.*Metal/);
    assert.match(page.specs, /3840 × 2160.*24 fps.*02:00/);
    assert.equal(page.aspectRatio, '3840 / 2160');
    assert.equal(page.loop, false);
    assert.equal(page.poster, '/works/assets/posters/when-we-sang.jpg');
    assert.equal(page.source, url);
    assert.equal(page.download, url);
    const home = read(english ? 'en/index.html' : 'index.html');
    const card = home.split('data-home-film="when-we-sang"')[1].split('</a>')[0];
    assert.ok(card.includes(title) && card.includes('02:00') && card.includes(page.poster));
    assert.equal(page.next, filmPath('a-reserve-of-night', english));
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
    assert.equal((html.match(/id="viewer-socials"/g) || []).length, 0);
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

test('each localized film and project page links directly to its own published posts', () => {
  const featured = read('works/index.html').split('id="featured"')[1].split('</section>')[0];
  const expected = id => Array.from(catalog.works.find(f => f.id === id).social || []);
  assert.deepEqual(socialUrls(featured), expected(catalog.featured));
  for (const english of [false, true]) {
    for (const id of ids) {
      const { html } = readFilm(id, english);
      assert.deepEqual(socialUrls(html), expected(id), id);
      assert.ok(html.includes('data-film-socials="' + id + '"'), id);
    }
    for (const project of JSON.parse(read('projects.json')).filter(p => p.section === 'work' && p.slug)) {
      const html = read(filmPath(project.slug, english) + 'index.html');
      assert.deepEqual(socialUrls(html), (project.links || []).map(link => link.url), project.id);
    }
  }
});

test('A Reserve of Night plays the complete one-minute film', () => {
  for (const english of [false, true]) {
    const page = readFilm('a-reserve-of-night', english);
    assert.equal(page.position, '17 / 18');
    assert.equal(page.title, english ? 'A Reserve of Night' : '밤의 예비량');
    assert.match(page.description, /7,680/);
    assert.match(page.credits, /Three\.js.*Claude Code.*Suno/);
    assert.match(page.specs, /1920 × 1080.*30 fps.*01:00/);
    assert.equal(page.next, filmPath('hangang-skyline-zone', english));
    assert.equal(page.source, page.download);
  }
});

test('Hangang Skyline Zone closes the loop with the bilingual note and all three stations', () => {
  const id = 'hangang-skyline-zone';
  for (const english of [false, true]) {
    const page = readFilm(id, english);
    assert.equal(page.position, '18 / 18');
    assert.equal(page.title, english ? 'Hangang Skyline Zone' : '한강 스카이라인 존');
    assert.match(page.description, english ? /^I wanted Seoul.*Sonic 3, my favorite game growing up/ : /^어릴적 가장 즐겨하던 게임인 〈소닉 3〉/);
    assert.match(page.description, english ? /September 27, 2025.*Yeouido, Yeouinaru and Mapo.*Teal.*getting off.*gold.*getting on/s :
      /2025년 9월 27일.*여의도역·여의나루역·마포역.*시간대별 승하차 인원.*하차는 청록빛, 승차는 금빛/s);
    assert.match(page.credits, /Riverline FM/);
    assert.match(page.specs, /3840 × 2160.*60 fps.*01:36/);
    assert.equal(page.poster, '/works/assets/posters/hangang-skyline-zone.jpg');
    assert.equal(page.source, 'https://github.com/DECK6/adxdeck/releases/download/art-films-20270101-hangang-skyline-zone/hangang-skyline-zone.mp4');
    assert.equal(page.source, page.download);
    assert.equal(page.loop, true);
    assert.equal(page.next, filmPath('ink-breath', english));
  }
});
