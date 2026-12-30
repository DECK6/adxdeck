import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const file = name => new URL('../' + name.replace(/^\//, ''), import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('works/works.js'), context);
const { order, works, featured } = context.window.PORTFOLIO;
const films = Array.from(order, id => works.find(w => w.id === id));
const projects = JSON.parse(read('projects.json')).filter(x => x.section === 'work');
const projectRoutes = ['sumgyeol','ultraviolet','sangsang-yurang','prectxe','afterimage-of-the-hand','breath-of-chaos','christmas-at-the-incinerator','afterglow','zandari-festa'];
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const route = (id, en) => '/works/' + id + (en ? '/en/' : '/');
const attr = (html, name) => html.match(new RegExp('<meta (?:name|property)="' + name + '" content="([^"]*)"'))?.[1];
const locale = en => en ? 'en' : 'ko';

test('only listed works have public detail pages in either language', () => {
  const published = readdirSync(file('works/'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && [false, true].some(en =>
      existsSync(file(route(entry.name, en) + 'index.html'))))
    .map(entry => entry.name);
  assert.deepEqual(published.sort(), [...order, ...projectRoutes].sort());
});

test('a crawler gets the correct URL, artwork title and distinct cover in every static language page', () => {
  const images = new Set();
  for (const [i, item] of [...films,...projects].entries()) {
    const film = i < films.length;
    const slug = film ? item.id : projectRoutes[i-films.length];
    const image = film ? item.poster : '/' + item.image;
    assert.ok(existsSync(file(image)), image);
    images.add(image);
    for (const en of [false,true]) {
      const lang = locale(en);
      const url = route(slug,en);
      const html = read(url + 'index.html');
      const canonical = 'https://dexa.art' + url;
      const title = en ? (film ? item.titleEn : item.en.title) : item.title;
      assert.ok(html.includes('<html lang="' + lang + '"'), url);
      assert.ok(html.includes('<link rel="canonical" href="'+canonical+'">'), url);
      assert.equal(attr(html, 'og:url'), canonical);
      assert.equal(attr(html, 'og:image'), 'https://dexa.art' + image);
      assert.equal(attr(html, 'twitter:image'), 'https://dexa.art' + image);
      assert.equal(attr(html, 'twitter:card'), 'summary_large_image');
      assert.ok(attr(html,'og:title').includes(escape(title)), url);
      assert.ok(attr(html,'og:description').length > 10, url);
      assert.ok(attr(html,'og:image:alt'), url);
      for (const [alternate,language] of [[false,'ko'],[true,'en'],[false,'x-default']]) {
        assert.ok(html.includes('hreflang="' + language + '" href="https://dexa.art' + route(slug,alternate) + '"'), url);
      }
      assert.equal((html.match(/<h1\b/g)||[]).length,1,url);
      assert.ok(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].includes(escape(title)),url);
      assert.doesNotMatch(html, /<dialog\b|data-open=|\/Volumes\/|\/Users\/|#work=/);
      const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(schema.url, canonical);
      assert.equal(schema.inLanguage, lang);
      assert.equal(schema.image, 'https://dexa.art' + image);
      assert.ok(html.includes('href="'+route(slug,!en)+'"'), url);
      assert.ok(html.includes('href="'+(en?'/works/?lang=en':'/works/')+'#'+(film?'works':'projects')+'"'),url);
      assert.equal(attr(html,'twitter:title'),attr(html,'og:title'));
      assert.equal(attr(html,'twitter:description'),attr(html,'og:description'));
      assert.equal(attr(html,'twitter:image:alt'),attr(html,'og:image:alt'));
      assert.equal(attr(html,'og:image:secure_url'),attr(html,'og:image'));
      assert.ok(Number(attr(html,'og:image:width')) > 0);
      assert.ok(Number(attr(html,'og:image:height')) > 0);
      assert.ok(html.includes('id="copy-link"'),url);
      assert.ok(html.includes('src="/works/share.js?v='),url);
    }
  }
  assert.equal(images.size,27);
});

test('a portrait JPEG with camera rotation has the same displayed dimensions in the page and its share preview', () => {
  for (const en of [false,true]) {
    const html = read(route('christmas-at-the-incinerator',en) + 'index.html');
    assert.equal(attr(html, 'og:image:width'), '3024');
    assert.equal(attr(html, 'og:image:height'), '4032');
    assert.match(html, /<img src="\/christmas_b39\.jpg" width="3024" height="4032"/);
  }
});

test('both homes and the gallery lead directly to the same pages without modal interceptors', () => {
  for (const f of ['index.html','en/index.html','works/index.html']) {
    const html = read(f);
    const home = f !== 'works/index.html';
    const en = f === 'en/index.html';
    assert.doesNotMatch(html, /id="(?:viewer|image-viewer)"|data-open=|href="[^"]*#work=/);
    for (const work of films) {
      const marker=(home?'data-home-film':'data-work')+'="'+work.id+'"';
      const card = html.split(marker)[1].split('</article>')[0];
      assert.ok(card.includes('href="'+route(work.id,en)+'"'),f+' '+work.id);
      assert.ok(!card.includes(work.video),work.id);
    }
    assert.ok(html.includes('href="'+route(featured,en)+'"'), f);
    for (const [i, project] of projects.entries()) {
      const card=html.split('data-project="'+project.id+'"')[1].split('</article>')[0];
      assert.ok(card.includes('href="'+route(projectRoutes[i],en)+'"'),project.id);
    }
  }
  for (const f of ['works/app.js','works/home.js']) assert.doesNotMatch(read(f),/showModal\(|\bopenWork\(/);
});

test('each film page keeps its media, controls, localized artist statement, credits, downloads and neighbours', () => {
  for (const [idx,w] of films.entries()) for (const en of [false,true]) {
    const path = route(w.id,en);
    const html = read(path+'index.html');
    const video = html.match(/<video [^>]+>/)?.[0] || '';
    assert.ok(video.includes('controls') && video.includes('playsinline') && video.includes('preload="none"'),path);
    assert.ok(video.includes('poster="'+w.poster+'"'));
    assert.doesNotMatch(video,/\b(autoplay|muted)\b/);
    assert.equal(/\bloop\b/.test(video),w.loop);
    assert.ok(html.includes('src="'+w.video+'" type="video/mp4"'));
    assert.ok(html.includes('href="'+w.video+'" download='));
    assert.ok(html.includes('href="'+w.poster+'" download='));
    for (const lang of ['ko','en']) assert.ok(html.includes(escape(w.description[lang])),path+' '+lang);
    assert.ok(html.includes(escape(en?w.creditEn:w.credit)));
    if (w.exhibition) assert.ok(html.includes(escape(w.exhibition[locale(en)])));
    assert.ok(html.includes('rel="prev" href="'+route(order[(idx+order.length-1)%order.length],en)+'"'));
    assert.ok(html.includes('rel="next" href="'+route(order[(idx+1)%order.length],en)+'"'));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(schema.contentUrl,w.video);
    assert.equal(schema.thumbnailUrl,'https://dexa.art'+w.poster);
    assert.equal(schema.duration,'PT'+w.duration+'S');
  }
});

test('sitemap includes all 54 localized work canonical URLs once', () => {
  const xml = read('sitemap.xml');
  for (const id of [...order, ...projectRoutes]) for (const en of [false,true]) {
    const url='https://dexa.art'+route(id,en);
    assert.equal(xml.split('<loc>'+url+'</loc>').length-1,1,url);
  }
});

function openCollection(path) {
  const location = new URL(path, 'https://dexa.art');
  const home = location.pathname !== '/works/';
  const en = location.pathname === '/en/';
  const html = read(location.pathname + 'index.html');
  let redirected;
  location.replace = path => { redirected = path; };
  const events = {};
  const cards = Array.from(html.matchAll(/data-(home-film|work)="([^"]+)" data-group="([^"]+)"/g),
    ([, key, id, group]) => ({
      hidden: false, closest() { return this; },
      dataset: { [key === 'home-film' ? 'homeFilm' : 'work']: id, group }
    }));
  const filters = ['all', 'individual', 'confluence'].map(filter => ({
    dataset: { filter },
    addEventListener(key, fn) { this[key] = fn; },
    setAttribute(key, value) { this[key] = value; }
  }));
  const count = {};
  const filterGroup = { hidden: /class="film-filters"[^>]* hidden/.test(html) };
  const document = {
    documentElement: { lang: en ? 'en' : 'ko', dataset: home ? {page:'home'} : {} },
    querySelectorAll(selector) {
      if (selector === (home ? '[data-home-film]' : '[data-work]')) return cards;
      if (selector === '[data-filter]') return filters;
      return [];
    },
    querySelector(selector) {
      if (selector === '.film-filters') return filterGroup;
      if (selector === (home ? '#work-count' : '#filter-count')) return count;
      throw Error('Unexpected selector: ' + selector);
    }
  };
  vm.runInNewContext(read('works/app.js'), {
    document, location, URLSearchParams, URL,
    window: { addEventListener(name, fn) { events[name] = fn; } }
  });
  return {
    get redirect() { return redirected; },
    setHash(hash) { location.hash = hash; events.hashchange(); },
    filter(name) { filters.find(button => button.dataset.filter === name).click(); },
    visible() { return cards.filter(card => !card.hidden).map(card => card.dataset.homeFilm || card.dataset.work); },
    filters, count, filterGroup
  };
}

test('legacy links resolve to the requested film and language without breaking Back or passing through arbitrary paths', () => {
  for (const id of order) {
    assert.equal(openCollection('/works/#work=' + id).redirect, route(id,false));
    assert.equal(openCollection('/works/?lang=en&from=social#work=' + id).redirect, route(id,true) + '?from=social');
    assert.equal(openCollection('/en/#work=' + id).redirect, route(id,true));
    assert.equal(openCollection('/#work=' + id).redirect, route(id,false));
  }
  for (const hash of ['#artist','#projects','#work=spring','#work=weave','#work=summer','#work=yunseul',
    '#work=four-seasons','#work=%','#work=..%2F..','#work=%2F%2Fevil.example','#work=constructor']) {
    assert.equal(openCollection('/works/' + hash).redirect, undefined);
  }
  const gallery = openCollection('/works/?lang=unknown#artist');
  gallery.setHash('#work=when%2Dwe%2Dsang');
  assert.equal(gallery.redirect, '/works/when-we-sang/');
});

test('filters preserve catalog order, existing anchors and social rows on both homes and the gallery', () => {
  for (const path of ['/','/en/','/works/']) {
    const gallery = openCollection(path);
    assert.equal(gallery.filterGroup.hidden, false, path + ' filters must be visible');
    for (const name of ['confluence', 'individual', 'all']) {
      gallery.filter(name);
      const expected = films.filter(film => name === 'all' || film.group === name).map(film => film.id);
      assert.deepEqual(gallery.visible(), expected);
      assert.equal(gallery.count.textContent, String(expected.length).padStart(2,'0') + (path === '/works/' ? ' FILMS' : ''));
      assert.equal(gallery.filters.filter(button => button['aria-pressed'] === 'true').length, 1);
    }
  }
});

test('copy preserves the exact canonical URL, and users can select it when clipboard access is blocked', async () => {
  for (const en of [false,true]) {
    const url = 'https://dexa.art' + route('when-we-sang', en);
    const label = {textContent: en ? 'Copy link' : '링크 복사'};
    const button = {hidden:true, querySelector:()=>label, addEventListener(k,fn){this[k]=fn;},after(input){this.field=input;}};
    const clipboard = { async writeText(value) { this.written = value; } };
    const document = {
      documentElement: {lang:locale(en)},
      querySelector(selector) { return selector === '#copy-link' ? button : selector === 'link[rel="canonical"]' ? {href:url} : null; },
      createElement() { return {setAttribute(){},select(){this.selected=true;}}; }
    };
    vm.runInNewContext(read('works/share.js'), {document, navigator:{clipboard}, setTimeout(){},clearTimeout(){}});
    await button.click();
    assert.equal(button.hidden, false);
    assert.equal(clipboard.written, url);
    assert.equal(label.textContent, en ? 'Copied' : '복사됨');
    clipboard.writeText = async () => { throw Error('Unavailable'); };
    await button.click();
    assert.ok(button.field.selected && button.field.readOnly);
    assert.equal(button.field.value, url);
  }
});

test('the artist note toggles language without seeking, starting or stopping the film', () => {
  const notes = ['ko','en'].map(note => ({dataset:{note}}));
  const switches = ['ko','en'].map(language => ({
    dataset:{language}, addEventListener(name, fn){this[name]=fn;}, setAttribute(k,v){this[k]=v;}
  }));
  const element = { addEventListener(){}, querySelector(){return {textContent:'Copy link', addEventListener(){}};} };
  const video = { ...element, paused:false, currentTime:39.9 };
  const document = {
    documentElement:{lang:'ko'},
    querySelector: selector => selector === '#film' ? video : element,
    querySelectorAll: selector => selector === '[data-language]' ? switches : notes
  };
  vm.runInNewContext(read('works/detail.js'), {document});
  for (const button of switches.reverse()) {
    button.click();
    assert.deepEqual(notes.filter(n=>!n.hidden).map(n=>n.dataset.note), [button.dataset.language]);
    assert.equal(button['aria-pressed'], 'true');
    assert.equal(document.documentElement.lang,'ko');
    assert.equal(video.currentTime,39.9);
    assert.ok(!video.paused);
  }
});
