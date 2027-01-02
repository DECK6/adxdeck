import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const profile = read('about-deck.html');
const records = [...profile.matchAll(/<article\b([^>]*)data-record-id="([^"]+)"([^>]*)>([\s\S]*?)<\/article>/g)];
const groupsOf = row => (row[1] + row[3]).match(/data-groups="([^"]+)"/)[1].split(' ');
const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

test('desktop, mobile, footer and studio About links open the complete profile at its cover', () => {
  for (const file of ['index.html', 'en/index.html', 'blog/index.html', 'blog/post.html']) {
    const html = read(file);
    const dest = file.startsWith('en/') ? '/about-deck.html?lang=en' : '/about-deck.html';
    const links = [...html.matchAll(/<a href="([^"]+)"[^>]*>About<\/a>/gi)].map(m => m[1]);
    assert.deepEqual(links, [dest, dest, dest], file);
    if (file.startsWith('blog/')) continue;
    const studio = html.split('id="about"')[1].split('<details')[0];
    assert.deepEqual([...studio.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [dest], file);
  }
  const artist = read('works/index.html').split('id="artist"')[1].split('</section>')[0];
  assert.match(artist, /href="\/about-deck\.html"/);
});

test('the avatar cover leads into the current bilingual gallery biography and teaching history without JS', () => {
  const context = { window: {} };
  vm.runInNewContext(read('works/works.js'), context);
  const { intro, introEn, bio, bioEn } = context.window.PORTFOLIO.artist;
  const firstSection = profile.split('<main')[1].split('</section>')[0];
  assert.match(firstSection, /cover-grid/);
  assert.match(firstSection, /src="deck-avatar.jpg"/);
  const beforeCareer = profile.split('id="career-gateway"')[0];
  for (const copy of [intro, introEn, bio, bioEn]) assert.ok(text(beforeCareer).includes(copy), copy);
  assert.match(beforeCareer, /href="#career-gateway"[^>]*>강의 이력/);
});

test('the public profile distinguishes teaching dates, roles, exhibitions and completed studies', () => {
  const content = text(profile);
  const record = id => text(records.find(m => m[2] === id)?.[4] || '');
  const samsung = record('lecture-samsung-mulsan');
  for (const fact of ['주강사', '2026.08.10', '2026.10.20']) assert.ok(samsung.includes(fact), samsung);
  assert.match(record('lecture-lg-ax-camp'), /보조강사/);
  assert.match(record('edu-hanyang-women-ai-agent'), /AI 에이전트 활용/);
  assert.match(record('edu-kocca-nca2-art-tech'), /37일.*216시간/);
  assert.match(record('edu-kocca-nca3-facilitator'), /93일.*548시간/);
  assert.equal(records.filter(m => /NCA 3기/.test(text(m[4]))).length, 1);
  assert.equal(records.filter(m => /광주광역시의회/.test(text(m[4]))).length, 1);
  for (const subject of ['우리 아이 공부지도', 'AI로 만드는 마케팅 콘텐츠', '스포츠 창업자', '청소년 미디어아트', 'SEOULCON 2026']) {
    assert.ok(records.some(m => text(m[4]).includes(subject)), subject);
  }
  assert.ok(/KAIST 문화기술대학원[^<]{0,70}수료.{0,12}2026\.11/.test(content));
  assert.ok(!/재학 중|보강 필요|Career Master DB|Rank Group/.test(content));
});

test('the profile distinguishes completed exhibitions from the upcoming Gyeol screening', () => {
  const highlights = profile.split('class="highlights"')[1].split('</div>')[0];
  const summary = text(highlights);
  assert.match(summary, /〈결〉.{0,20}2027년 3월.{0,33}예정/);
  assert.ok(highlights.includes('href="/works/gyeol/"'));
  assert.ok(highlights.includes('href="/works/#development"'));
  for (const item of JSON.parse(read('projects.json')).filter(p => ['dev-02', 'dev-09'].includes(p.id))) {
    assert.ok(summary.includes(item.title), item.title);
    for (const credit of item.exhibitions) assert.ok(summary.includes(credit), credit);
  }
});

test('career sections and filters lead with companies, schools, public institutions and special lectures', () => {
  const order = ['corp', 'education', 'institution', 'community'];
  const sections = [...profile.matchAll(/<section\b[^>]*data-lane="([^"]+)"/g)].map(m => m[1]);
  const filters = [...profile.matchAll(/<button\b[^>]*data-filter="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(sections.slice(0, 4), order);
  assert.deepEqual(filters, ['all', 'training', ...sections]);
  const description = profile.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.match(description, /기업.*학교.*공공기관.*특강/);
  const teaching = records.filter(row => groupsOf(row).includes('training'));
  const corporateTeaching = teaching.filter(row => groupsOf(row).includes('corp'));
  assert.ok(corporateTeaching.length > 0);
  assert.deepEqual(records.slice(0, corporateTeaching.length), corporateTeaching);
});

test('BOBSNU appears once as a dated corporate AI workshop', () => {
  const workshops = records.filter(m => /BOBSNU|밥스누/.test(text(m[4])));
  assert.equal(workshops.length, 1);
  const [row] = workshops;
  assert.deepEqual(groupsOf(row), ['corp', 'training', 'ax']);
  assert.match(text(row[4]), /BOBSNU.*AI.*실습.*강사.*2026\.11\.27/);
});

test('every filter count matches distinct published items and every card has a reachable category', () => {
  const ids = records.map(m => m[2]);
  assert.equal(new Set(ids).size, ids.length);
  const groups = records.map(groupsOf);
  const filters = new Map([...profile.matchAll(/<button[^>]*data-filter="([^"]+)"[^>]*>[^<]+<span>(\d+)<\/span>/g)].map(m => [m[1], Number(m[2])]));
  for (const key of ['all', 'training', 'corp', 'institution', 'community', 'education', 'ax', 'content']) assert.ok(filters.get(key) > 0, key);
  for (const [key, count] of filters) {
    assert.equal(count, groups.filter(tags => key === 'all' || tags.includes(key)).length, key);
  }
  for (const tags of groups) assert.ok(tags.every(tag => tag !== 'all' && filters.has(tag)), tags.join(', '));
});

test('profile inquiries use the same accessible submission path as home and preserve the type and subject', () => {
  const handler = read('index.html').match(/<script defer src="\/en\/script\.js\?v=[^"]+"><\/script>/)[0];
  assert.ok(profile.includes(handler), 'missing current inquiry handler');
  assert.equal(profile.match(/id="contact-form"/g).length, 1);
  const form = profile.split('<form id="contact-form"')[1].split('</form>')[0];
  assert.ok(!form.includes('onsubmit='));
  assert.ok(form.includes('action="https://api.web3forms.com/submit"'));
  assert.ok(form.includes('name="subject" value="DEXA About DECK Inquiry"'));
  assert.ok(form.includes('name="inquiry_type"'));
  const types = [...profile.matchAll(/data-inquiry-type="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(types, ['강의 문의', '협업 문의']);
  for (const type of types) {
    assert.ok(form.includes(`<option value="${type}">`), type);
  }
  assert.match(form, /id="error-message"[^>]+role="alert"/);
  assert.match(form, /id="success-message"[^>]+role="status"/);
});
