import fs from 'node:fs';

const site = 'https://dexa.art';

export function workPath(item, en = false) {
  if (item.url) return en ? item.en.url : item.url;
  const slug = item.slug || item.id;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error('Invalid work path ' + slug);
  return `/works/${slug}/${en ? 'en/' : ''}`;
}

// Some cameras store pixels in landscape order and rotate them for display.
// Read only the orientation tag in the primary TIFF directory of this APP1 segment.
function swapsAxes(segment) {
  if (segment.length < 16 || segment.toString('latin1', 0, 6) !== 'Exif\0\0') return false;
  const tiff = segment.subarray(6);
  const order = tiff.toString('latin1', 0, 2);
  if (order !== 'II' && order !== 'MM') return false;
  const u16 = i => order === 'II' ? tiff.readUInt16LE(i) : tiff.readUInt16BE(i);
  const u32 = i => order === 'II' ? tiff.readUInt32LE(i) : tiff.readUInt32BE(i);
  if (u16(2) !== 42) return false;
  const directory = u32(4);
  if (directory < 8 || directory + 2 > tiff.length) return false;
  const count = u16(directory);
  for (let n = 0, at = directory + 2; n < count && at + 12 <= tiff.length; n++, at += 12) {
    if (u16(at) !== 0x0112 || u16(at + 2) !== 3 || u32(at + 4) !== 1) continue;
    const orientation = u16(at + 8);
    return orientation >= 5 && orientation <= 8;
  }
  return false;
}

// Read the published still's actual dimensions. Original film resolution may differ.
export function stillInfo(src) {
  const data = fs.readFileSync(new URL('..' + src, import.meta.url));
  if (data.toString('ascii', 1, 4) === 'PNG') {
    return { type:'image/png', width:data.readUInt32BE(16), height:data.readUInt32BE(20) };
  }
  if (data.readUInt16BE(0) === 0xffd8) {
    let rotated = false;
    for (let i = 2; i + 8 < data.length && data[i] === 0xff;) {
      const marker = data[i + 1];
      if ([0xc0,0xc1,0xc2].includes(marker)) {
        const height = data.readUInt16BE(i + 5);
        const width = data.readUInt16BE(i + 7);
        return { type:'image/jpeg', width:rotated ? height : width, height:rotated ? width : height };
      }
      const length = data.readUInt16BE(i + 2);
      if (length < 2 || i + 2 + length > data.length || marker === 0xda) break;
      if (marker === 0xe1 && swapsAxes(data.subarray(i + 4, i + 2 + length))) rotated = true;
      i += length + 2;
    }
  }
  throw Error('Missing JPEG or PNG dimensions for ' + src);
}

export function shareMetadata({en, url, label, description, image, still, alt, esc}) {
  return `<meta property="og:site_name" content="DEXA">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${en ? 'en_US' : 'ko_KR'}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(label)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:image:secure_url" content="${esc(image)}">
  <meta property="og:image:type" content="${still.type}">
  <meta property="og:image:width" content="${still.width}">
  <meta property="og:image:height" content="${still.height}">
  <meta property="og:image:alt" content="${esc(alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(label)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <meta name="twitter:image:alt" content="${esc(alt)}">`;
}

export function copyButton(en) {
  return `<button type="button" id="copy-link" hidden><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3"/></svg><span aria-live="polite">${en ? 'Copy link' : '링크 복사'}</span></button>`;
}

function specs(work, en, duration, esc) {
  const rows = [
    [en ? 'Resolution' : '원본 해상도', work.resolution.join(' × ')],
    [en ? 'Frame rate' : '프레임', work.fps + ' fps'],
    [en ? 'Duration' : '재생 시간', duration(work.duration)],
    [en ? 'Sound' : '사운드', en ? (work.sound ? 'With sound' : 'Silent') : (work.sound ? '사운드 포함' : '무음')],
    [en ? 'Repeat' : '반복', en ? (work.loop ? 'Seamless loop' : 'Non-seamless') : (work.loop ? '심리스 루프' : '비심리스')]
  ];
  return `<dl id="film-specs" class="specs">${rows.map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
}

function filmBody(work, lang, title, still, { esc, duration }) {
  const en = lang === 'en';
  const description = ['ko','en'].map(code => {
    const text = [work.exhibition?.[code], work.description[code]].filter(Boolean).join('\n\n');
    return `<p data-note="${code}" lang="${code}"${lang === code ? '' : ' hidden'}>${esc(text)}</p>`;
  }).join('\n          ');
  return `<section class="screen film-screen" aria-labelledby="work-title" style="--ratio:${work.resolution.join(' / ')}">
        <video id="film" controls playsinline preload="none" poster="${esc(work.poster)}" width="${still.width}" height="${still.height}"${work.loop ? ' loop' : ''} aria-label="${esc(title)} · ${en ? (work.sound ? 'With sound' : 'Silent') : (work.sound ? '사운드 포함' : '무음')}">
          <source src="${esc(work.video)}" type="video/mp4">
        </video>
        <button class="start" type="button" hidden aria-label="${en ? 'Play film' : '전체 영상 재생'} · ${esc(title)}"><span class="play-mark" aria-hidden="true"></span><span id="time">${duration(work.duration)}</span></button>
      </section>
      <p id="error" role="alert" hidden>${en ? 'The film could not be played.' : '영상을 재생할 수 없습니다.'} <a href="${esc(work.video)}">${en ? 'Open video' : '영상 직접 열기'}</a></p>
      ${specs(work, en, duration, esc)}
      <section class="notes" aria-labelledby="note-title">
        <div class="note-copy">
          <div class="note-head">
            <h2 id="note-title">${en ? 'Artist’s note' : '작가노트'}</h2>
            <div class="note-switch" role="group" aria-label="${en ? 'Artwork description language' : '작품 설명 언어'}" hidden>
              <button type="button" data-language="ko" aria-pressed="${!en}" lang="ko">한국어</button>
              <button type="button" data-language="en" aria-pressed="${en}" lang="en">English</button>
            </div>
          </div>
          ${description}
        </div>
        <aside class="credits"><h2>${en ? 'Credits' : '크레딧'}</h2>
          <p>${esc(en ? work.creditEn : work.credit)}</p>
          <a href="${esc(work.video)}" download="${work.id}-preview.mp4">${en ? 'Download preview' : '프리뷰 다운로드'} <span aria-hidden="true">↓</span></a>
          <a href="${esc(work.poster)}" download="${work.id}-still.jpg">${en ? 'Download artwork image' : '작품 이미지 다운로드'} <span aria-hidden="true">↓</span></a>
        </aside>
      </section>`;
}

export function renderWork(items, index, lang, shared) {
  const { esc, assetHash, socialLinks, socialIcons } = shared;
  const en = lang === 'en';
  const item = items[index];
  const film = Boolean(item.poster);
  const title = en ? (film ? item.titleEn : item.en.title) : item.title;
  const otherTitle = en ? item.title : (film ? item.titleEn : item.en.title);
  const subtitle = film ? (en ? item.subtitleEn : item.subtitle) : '';
  const description = film ? (en ? item.captionEn : item.caption) : (en ? item.en.description : item.description);
  const cover = film ? item.poster : '/' + item.image;
  const alt = film ? (en ? 'Still from ' + title : title + ' 작품 장면') :
    (en ? item.en.imageAlt : item.imageAlt || title + ' 프로젝트 이미지');
  const still = stillInfo(cover);
  const url = site + workPath(item, en);
  const author = en ? 'Deck' : '육대근(DECK)';
  const label = title + ' | ' + author + ' · DEXA';
  const image = site + cover;
  const gallery = (en ? '/works/?lang=en' : '/works/') + (film ? '#works' : '#projects');
  const previous = items[(index + items.length - 1) % items.length];
  const next = items[(index + 1) % items.length];
  const neighborTitle = x => esc(en ? (x.titleEn || x.en.title) : x.title);
  const schema = {
    '@context':'https://schema.org', '@type':film ? 'VideoObject' : 'CreativeWork',
    '@id':url, url, name:title, alternateName:otherTitle, inLanguage:lang, image, description,
    creator:{ '@type':'Person', name:author, url:site + '/works/#artist' },
    ...(film ? {contentUrl:item.video, thumbnailUrl:image, duration:`PT${item.duration}S`, creditText:en ? item.creditEn : item.credit} : {})
  };
  const asset = file => `/works/${file}?v=${assetHash('works/' + file)}`;
  const project = film ? '' : `<figure class="exhibit">
        <a href="${esc(cover)}" aria-label="${en ? 'Full-size image' : '원본 이미지 보기'} · ${esc(title)}"><img src="${esc(cover)}" width="${still.width}" height="${still.height}" alt="${esc(alt)}" fetchpriority="high"></a>
        ${en ? `<figcaption>${esc(item.en.credit)}</figcaption>` : ''}
      </figure>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(label)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f3f1eb">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="ko" href="${site + workPath(item)}">
  <link rel="alternate" hreflang="en" href="${site + workPath(item,true)}">
  <link rel="alternate" hreflang="x-default" href="${site + workPath(item)}">
  ${shareMetadata({en, url, label, description, image, still, alt, esc})}
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
  <link rel="icon" href="/dexa-mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${asset('sumgyeol/stage.css')}">
  <link rel="stylesheet" href="${asset('viewer.css')}">
  <link rel="stylesheet" href="${asset('detail.css')}">
  <script src="${asset('share.js')}" defer></script>${film ? `
  <script src="${asset('detail.js')}" defer></script>
  <script src="${asset('posts.js')}" defer></script>` : ''}
</head>
<body>
  <div class="shell">
    <header class="masthead">
      <a class="brand" href="${en ? '/en/' : '/'}" aria-label="${en ? 'DEXA home' : 'DEXA 홈페이지'}">DECK<span>MEDIA ART</span></a>
      <a class="back" href="${gallery}"><span aria-hidden="true">←</span> ${film ? (en ? 'Films' : '영상 작품') : (en ? 'Projects' : '전시·프로젝트')}</a>
      <nav class="languages" aria-label="${en ? 'Language' : '언어'}">
        <a href="${workPath(item)}" lang="ko" hreflang="ko"${en ? '' : ' aria-current="page"'}>KO</a>
        <a href="${workPath(item,true)}" lang="en" hreflang="en"${en ? ' aria-current="page"' : ''}>EN</a>
      </nav>
    </header>
    <main>
      <div class="intro">
        <div>
          <p class="category" lang="en">${film ? 'FILM' : esc(item.category)} <span></span> ${film ? item.year : 'DECK'}</p>
          <h1 id="work-title">${esc(title)}</h1>
          ${subtitle && !title.toLowerCase().endsWith(subtitle.toLowerCase()) ? `<p class="subtitle">${esc(subtitle)}</p>` : ''}
          ${otherTitle !== title ? `<p class="company" lang="${en ? 'ko' : 'en'}">${esc(otherTitle)}</p>` : ''}
        </div>
        <div class="intro-copy"><p>${esc(description)}</p>
          <div class="share">${socialLinks(item,title)}${copyButton(en)}</div>
        </div>
      </div>
      ${film ? filmBody(item, lang, title, still, shared) : project}
      <nav class="siblings" aria-label="${en ? 'More works' : '다른 작품'}">
        <a rel="prev" href="${workPath(previous,en)}"><span>← ${en ? 'Previous' : '이전 작품'}</span>${neighborTitle(previous)}</a>
        <span class="position">${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}</span>
        <a rel="next" href="${workPath(next,en)}"><span>${en ? 'Next' : '다음 작품'} →</span>${neighborTitle(next)}</a>
      </nav>
    </main>
    <footer><a href="${gallery}">${en ? 'All works' : '작품 목록'}</a><a href="mailto:deck@dexa.art">deck@dexa.art</a></footer>
  </div>
  ${socialIcons}
</body>
</html>
`.replace(/^[ \t]+$/gm, '');
}
