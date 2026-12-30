import fs from 'node:fs';
import { copyButton, shareMetadata, stillInfo } from './work-pages.mjs';
import { createHash } from 'node:crypto';

const base = '/works/sumgyeol/';
const media = 'https://github.com/DECK6/adxdeck/releases/download/stage-art-sumgyeol-20261219/';
const directory = new URL('../works/sumgyeol/', import.meta.url);
const songs = JSON.parse(fs.readFileSync(new URL('program.json', directory), 'utf8'));
const cover = songs.find(song => song.id === '05');
const poster = song => `${base}posters/${song.id}.jpg`;
const video = song => `${media}sumgyeol-${song.id}.mp4`;
const duration = song => `00:${String(Math.round(song.seconds)).padStart(2, '0')}`;

function asset(file) {
  const version = createHash('sha256').update(fs.readFileSync(new URL(file, directory))).digest('hex').slice(0, 10);
  return `${base}${file}?v=${version}`;
}

export function renderSumgyeol(locale, project, {esc, assetHash, socialLinks, socialIcons}) {
  if (songs.length !== 14 || !cover || poster(cover) !== '/' + project.image) {
    throw new Error('Expected the complete concert programme and the Everyday I Fall in Love cover');
  }
  const en = locale === 'en';
  const title = en ? 'The Breath of Jazz' : '함께 호흡하는 재즈의 숨결';
  const group = en ? 'Hyejin Jazzblend · Second Recital' : '하이진재즈블렌드 제 2회 정기 발표회';
  const description = en
    ? 'Deck was responsible for all stage art for this performance. Fourteen songs unfold across five wall panels and five ceiling panels at Poptist Hall.'
    : '육대근(DECK)이 공연의 무대 아트 전반을 담당했습니다. 팝티스트홀의 벽면 다섯 곳과 천장 다섯 곳을 잇는 LED 화면에 열네 곡의 풍경을 펼쳤습니다.';
  const note = en ? 'Audience view · Silent stage simulations' : '객석 시점의 무대 시뮬레이션 · 무음';
  const heading = en ? 'Song highlights' : '곡별 하이라이트';
  const gallery = en ? '/works/?lang=en#projects' : '/works/#projects';
  const back = en ? 'Exhibitions & Projects' : '전시·프로젝트';
  const name = song => en ? song.titleEn : song.title;
  const caption = song => en ? song.captionEn : song.caption;
  const canonical = 'https://dexa.art' + (en ? project.en.url : project.url);
  const pageTitle = `${title} | ${en ? 'Deck' : '육대근(DECK)'} · DEXA`;
  const label = en ? 'Play highlight' : '하이라이트 재생';
  const schema = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, description, url: canonical,
    inLanguage: locale, image: 'https://dexa.art' + poster(cover),
    creator: { '@type': 'Person', name: en ? 'Deck' : '육대근', url: 'https://dexa.art/works/#artist' },
    hasPart: songs.map(song => ({
      '@type': 'VideoObject', name: name(song), description: caption(song),
      url: canonical + '#song-' + song.id, contentUrl: video(song), thumbnailUrl: 'https://dexa.art' + poster(song),
      uploadDate: '2026-12-19', duration: `PT${song.seconds}S`
    }))
  };
  const cards = songs.map((song, index) => {
    if (song.id !== String(index + 1).padStart(2, '0') || !name(song) || !caption(song) ||
        !fs.existsSync(new URL('posters/' + song.id + '.jpg', directory))) {
      throw new Error(`Invalid stage highlight: ${song.id}`);
    }
    const current = song === cover ? ' aria-current="true"' : '';
    return `<li>
          <a class="song" data-song="${song.id}" data-caption="${esc(caption(song))}" href="${video(song)}"${current}>
            <div class="still"><img src="${poster(song)}" width="1920" height="640" alt="" loading="lazy" decoding="async">
              <span class="length">${duration(song)}</span>
            </div>
            <div class="song-line"><span class="number">${song.id}</span><span class="song-name">${esc(name(song))}</span><span class="play-mark" aria-hidden="true"></span></div>
          </a>
        </li>`;
  });
  return `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(group + ' · ' + description)}">
  <meta name="theme-color" content="#f3f1eb">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ko" href="https://dexa.art${project.url}">
  <link rel="alternate" hreflang="en" href="https://dexa.art${project.en.url}">
  <link rel="alternate" hreflang="x-default" href="https://dexa.art${project.url}">
  ${shareMetadata({
    en, url:canonical, label:pageTitle, description, image:schema.image,
    still:stillInfo(poster(cover)), alt:en ? project.en.imageAlt : project.imageAlt, esc
  })}
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
  <link rel="stylesheet" href="${asset('stage.css')}">
  <link rel="icon" href="/dexa-mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/works/viewer.css?v=${assetHash('works/viewer.css')}">
  <script src="/works/share.js?v=${assetHash('works/share.js')}" defer></script>
  <script src="${asset('player.js')}" defer></script>
</head>
<body>
  <div class="shell">
    <header class="masthead">
      <a class="brand" href="${en ? '/en/' : '/'}" aria-label="${en ? 'DEXA home' : 'DEXA 홈페이지'}">DECK<span>MEDIA ART</span></a>
      <a class="back" href="${gallery}"><span aria-hidden="true">←</span> ${esc(back)}</a>
      <nav class="languages" aria-label="${en ? 'Language' : '언어'}">
        <a href="${project.url}" lang="ko" hreflang="ko"${en ? '' : ' aria-current="page"'}>KO</a>
        <a href="${project.en.url}" lang="en" hreflang="en"${en ? ' aria-current="page"' : ''}>EN</a>
      </nav>
    </header>
    <main>
      <div class="intro">
        <div>
          <p class="category">STAGE ART <span></span> 2026</p>
          <h1>${esc(title)}</h1>
          <p class="company">${esc(group)}</p>
        </div>
        <div class="intro-copy">
          <p>${esc(description)}</p>
          <div class="share">${socialLinks(project,title)}${copyButton(en)}</div>
        </div>
      </div>
      <section id="stage" aria-labelledby="stage-title">
        <div class="screen">
          <video id="film" controls playsinline muted preload="none" poster="${poster(cover)}" width="1920" height="640" aria-labelledby="stage-title" aria-describedby="view-note">
            <source src="${video(cover)}" type="video/mp4">
          </video>
          <button class="start" type="button" hidden aria-label="${label}">
            <span class="play-mark" aria-hidden="true"></span><span id="time">${duration(cover)}</span>
          </button>
        </div>
        <p id="error" role="alert" hidden>${en ? 'This clip could not be played.' : '이 영상을 재생하지 못했습니다.'} <a href="${video(cover)}">${en ? 'Open MP4' : 'MP4 파일 열기'} ↗</a></p>
        <div class="caption">
          <div aria-live="polite" aria-atomic="true">
            <p class="position"><span id="index">05</span> / 14</p>
            <h2 id="stage-title">${esc(name(cover))}</h2>
          </div>
          <p id="scene">${esc(caption(cover))}</p>
          <div class="transport" hidden>
            <button type="button" id="prev" aria-label="${en ? 'Previous song' : '이전 곡'}">←</button>
            <button type="button" id="next" aria-label="${en ? 'Next song' : '다음 곡'}">→</button>
          </div>
        </div>
      </section>
      <section class="programme" aria-labelledby="program-title">
        <div class="program-heading">
          <div><h2 id="program-title">${heading} <sup>14</sup></h2><p id="view-note">${note}</p></div>
          <button type="button" id="sequence" hidden aria-pressed="false" data-stop="${en ? 'Stop sequence' : '이어보기 중지'}"><span class="play-mark" aria-hidden="true"></span><span>${en ? 'Play all 14' : '14곡 이어보기'}</span></button>
        </div>
        <ol class="songs">
        ${cards.join('\n        ')}
        </ol>
      </section>
    </main>
    <footer><a class="back" href="${gallery}">← ${esc(back)}</a><span>© 2026 Deck</span></footer>
  </div>
${project.links?.length ? '  ' + socialIcons + '\n' : ''}</body>
</html>
`;
}
