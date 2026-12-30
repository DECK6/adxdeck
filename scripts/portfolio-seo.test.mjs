import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(root, 'works/index.html'), 'utf8');
const catalogContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'works/works.js'), 'utf8'), catalogContext);
const videos = new Map(catalogContext.window.PORTFOLIO.works.map(work => [work.id, work.video]));
const entries = ['ink-breath', 'gyeol', 'sand-pendulum', 'breath-beneath-the-tide', 'nakhwa', 'gyeong', 'joinery', 'full-house', 'resolution-of-shade', 'the-habit-of-a-path', 'interstice-ink', 'the-length-of-neighbourhood', 'residual-stress', 'while-crossing-the-seasons', 'seoul-in-the-making', 'seoul-underside', 'four-days-the-forest-walked', 'seoul-after-the-signs', 'when-we-sang'];

test('a crawler receives all nineteen collection entries and usable video links without running JavaScript', () => {
  const collection = html.match(/<div id="work-grid"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
  assert.deepEqual([...collection.matchAll(/data-work="([^"]+)"/g)].map(match => match[1]), entries);
  for (const id of entries) {
    assert.ok(collection.includes(`href="/works/${id}/"`), id);
    const detail = fs.readFileSync(path.join(root, 'works', id, 'index.html'), 'utf8');
    assert.ok(detail.includes(`<source src="${videos.get(id)}" type="video/mp4">`), id);
  }
  assert.match(collection, /먹의 호흡/);
  assert.match(collection, /하모노그래프/);
  assert.match(collection, /만석/);
  assert.match(collection, /그늘의 해상도/);
  assert.match(collection, /길의 버릇/);
  assert.match(collection, /간극 · 먹/);
  assert.match(collection, /이웃의 길이/);
  assert.match(collection, /잔류응력/);
  assert.match(collection, /사계를 건너는 동안/);
  assert.match(collection, /서울이 오는 순서/);
  assert.equal(videos.get('seoul-in-the-making'), 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261227-seoul-in-the-making/seoul-in-the-making.mp4');
  assert.equal(videos.get('while-crossing-the-seasons'), 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261227-while-crossing-the-seasons/while-crossing-the-seasons.mp4');
  assert.equal(videos.get('residual-stress'), 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261226-residual-stress/residual-stress.mp4');
  assert.equal(videos.get('the-length-of-neighbourhood'), 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261226-the-length-of-neighbourhood/the-length-of-neighbourhood.mp4');
  assert.equal(videos.get('the-habit-of-a-path'), 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261220-the-habit-of-a-path/the-habit-of-a-path.mp4');
  assert.equal(videos.get('interstice-ink'), 'https://github.com/DECK6/adxdeck/releases/download/art-films-20261222-interstice-ink/interstice-ink.mp4');
});

test('the initial document includes its featured artwork, artist biography and inquiry destination', () => {
  const featured = html.match(/<section id="featured"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
  assert.match(featured, /<h2>먹의 호흡/);
  assert.match(featured, /src="\/works\/assets\/posters\/ink-breath.jpg"/);
  assert.match(html, /id="artist-bio">[^<]*실시간 시뮬레이션/);
  assert.match(html, /<a[^>]*href="mailto:deck@dexa.art[^\"]*"[^>]*id="materials-link"/);
});

test('search and social metadata describe the real gallery and its canonical preview image', () => {
  assert.match(html, /<title>[^<]*미디어아트[^<]*육대근[^<]*DEXA<\/title>/);
  const content = property => html.match(new RegExp(`<meta (?:property|name)="${property}" content="([^"]+)"`))?.[1];
  assert.equal(content('og:url'), 'https://dexa.art/works/');
  assert.equal(content('og:type'), 'website');
  assert.equal(content('og:image'), 'https://dexa.art/works/assets/posters/ink-breath.jpg');
  assert.equal(content('twitter:card'), 'summary_large_image');
  assert.equal(content('twitter:image'), content('og:image'));
  assert.ok(fs.existsSync(path.join(root, new URL(content('og:image')).pathname)));
});

test('collection structured data preserves nineteen entries and nineteen distinct films without a self-referencing series', () => {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  const graph = scripts.flatMap(value => value['@graph'] || [value]);
  const collection = graph.find(value => value['@type'] === 'CollectionPage');
  assert.ok(collection, 'gallery must have CollectionPage structured data');
  assert.equal(collection.url, 'https://dexa.art/works/');
  assert.equal(collection.inLanguage, 'ko-KR');
  assert.equal(collection.mainEntity.numberOfItems, 19);
  const items = collection.mainEntity.itemListElement;
  assert.deepEqual(items.map(value => value.position), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
  assert.equal(items[7].item.url, 'https://dexa.art/works/full-house/');
  assert.equal(items[7].item.alternateName, 'Full House');
  assert.equal(items[8].item.url, 'https://dexa.art/works/resolution-of-shade/');
  assert.equal(items[8].item.alternateName, 'The Resolution of Shade');
  assert.equal(items[9].item.url, 'https://dexa.art/works/the-habit-of-a-path/');
  assert.equal(items[9].item.alternateName, 'The Habit of a Path');
  assert.equal(items[10].item.url, 'https://dexa.art/works/interstice-ink/');
  assert.equal(items[10].item.name, '간극 · 먹');
  assert.equal(items[10].item.alternateName, 'Interstice · Ink');
  assert.equal(items[11].item.url, 'https://dexa.art/works/the-length-of-neighbourhood/');
  assert.equal(items[11].item.name, '이웃의 길이');
  assert.equal(items[11].item.alternateName, 'The Length of Neighbourhood');
  assert.equal(items[12].item.url, 'https://dexa.art/works/residual-stress/');
  assert.equal(items[12].item.name, '잔류응력');
  assert.equal(items[12].item.alternateName, 'Residual Stress');
  assert.equal(items[13].item.url, 'https://dexa.art/works/while-crossing-the-seasons/');
  assert.equal(items[13].item.name, '사계를 건너는 동안');
  assert.equal(items[13].item.alternateName, 'While Crossing the Seasons');
  assert.equal(items[14].item.url, 'https://dexa.art/works/seoul-in-the-making/');
  assert.equal(items[14].item.name, '서울이 오는 순서');
  assert.equal(items[14].item.alternateName, 'The Order in Which Seoul Appears');
  assert.deepEqual(items.slice(15).map(({ item }) => [item.url, item.name, item.alternateName]), [
    ['https://dexa.art/works/seoul-underside/', '서울의 뒷면', 'The Underside of Seoul'],
    ['https://dexa.art/works/four-days-the-forest-walked/', '숲이 걸은 나흘', 'Four Days the Forest Walked'],
    ['https://dexa.art/works/seoul-after-the-signs/', '서울식당가', 'Seoul, After the Signs'],
    ['https://dexa.art/works/when-we-sang/', '우리가 노래하던 날', 'When We Sang']
  ]);
  const films = items.flatMap(value => [value.item, ...(value.item.hasPart || [])]);
  assert.equal(new Set(films.map(film => film.url)).size, 19);
  assert.ok(films.every(film => film.image.startsWith('https://dexa.art/works/assets/posters/')));
  assert.ok(films.every(film => film.creator['@id'] === 'https://dexa.art/works/#artist'));
  assert.ok(films.every(film => !film.hasPart?.some(part => part['@id'] === film['@id'])));
  assert.ok(graph.some(value => value['@type'] === 'Person' && value.name === '육대근'));
});
