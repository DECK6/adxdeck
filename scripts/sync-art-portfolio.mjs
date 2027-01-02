import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { networks } from './work-posts/catalog.mjs';
import { renderWork, workPath } from './work-pages.mjs';
import { renderSumgyeol } from './sumgyeol.mjs';
import { careerSections } from './about-career.mjs';
const root = path.resolve(import.meta.dirname, '..');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'works/works.js'), 'utf8'), context);
const catalog = context.window.PORTFOLIO;
const entries = JSON.parse(fs.readFileSync(path.join(root, 'projects.json'), 'utf8'));
const projects = entries.filter(project => project.section === 'work');
const development = entries.filter(item => item.section === 'dev' && item.exhibitions?.length);
for (const item of development) {
  if (!item.titleKo || !item.descriptionEn || !item.image || !item.url || !item.action || !item.actionEn) {
    throw new Error(`Missing development showcase metadata: ${item.id}`);
  }
}
for (const project of projects) {
  if (!project.en?.title || !project.en.description || !project.en.credit || !project.en.imageAlt) {
    throw new Error(`Missing English project metadata: ${project.id}`);
  }
}
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = new Map(catalog.works.map(work => [work.id, work]));
const seriesByFilm = new Map((catalog.series || []).flatMap(series => series.works.map(id => [id, series])));
const collection = catalog.order
  .filter(id => !seriesByFilm.has(id) || seriesByFilm.get(id).id === id)
  .map(id => {
    if (!byId.has(id)) throw new Error(`Missing collection film: ${id}`);
    return byId.get(id);
  });
const featured = byId.get(catalog.featured) || collection[0];
const canonical = 'https://dexa.art/works/';
const number = index => String(index + 1).padStart(2, '0');
const duration = seconds => {
  const tenths = Math.round(seconds * 10);
  const minutes = String(Math.floor(tenths / 600)).padStart(2, '0');
  const whole = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
  return `${minutes}:${whole}${tenths % 10 ? '.' + tenths % 10 : ''}`;
};

function filmSchema(work) {
  return {
    '@type': 'CreativeWork',
    '@id': `https://dexa.art${workPath(work)}`,
    url: `https://dexa.art${workPath(work)}`,
    name: work.title,
    alternateName: work.titleEn,
    description: work.caption,
    image: new URL(work.poster, canonical).href,
    creator: { '@id': `${canonical}#artist` }
  };
}

function galleryMetadata() {
  const title = '미디어아트 작품 | 육대근(DECK) · DEXA';
  const description = `육대근(DECK)의 미디어아트 영상 ${catalog.works.length}편과 전시·프로젝트 ${projects.length}개. 작품과 전시 이력을 살펴보고, 작가가 직접 개발한 미디어아트 도구를 체험하세요.`;
  const image = new URL(featured.poster, canonical).href;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person', '@id': `${canonical}#artist`,
        name: catalog.artist.name, alternateName: catalog.artist.alias,
        url: 'https://dexa.art/about-deck.html', description: catalog.artist.bio
      },
      {
        '@type': 'CollectionPage', '@id': canonical, url: canonical,
        name: title, description, inLanguage: 'ko-KR',
        publisher: { '@id': 'https://dexa.art/#organization' },
        mainEntity: {
          '@type': 'ItemList', numberOfItems: collection.length,
          itemListElement: collection.map((work, index) => {
            const item = filmSchema(work);
            const parts = seriesByFilm.get(work.id)?.works.filter(id => id !== work.id);
            if (parts?.length) item.hasPart = parts.map(id => {
              if (!byId.has(id)) throw new Error(`Missing series film: ${id}`);
              return filmSchema(byId.get(id));
            });
            return { '@type': 'ListItem', position: index + 1, item };
          })
        }
      }
    ]
  };
  return `<title>${esc(title)}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ko" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${canonical}?lang=en">
  <link rel="alternate" hreflang="x-default" href="${canonical}">
  <meta name="description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="DEXA">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${esc(image)}">
  <meta property="og:image:alt" content="${esc(featured.title)} 작품 장면">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(image)}">
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;
}

function exhibitionReference(work, locale) {
  return work.exhibition?.[locale] ? ` aria-describedby="exhibition-${esc(work.id)}"` : '';
}

function exhibitionLine(work, locale) {
  const notice = work.exhibition?.[locale];
  return notice ? `<span class="work-exhibition" id="exhibition-${esc(work.id)}">${esc(notice)}</span>` : '';
}

// Static cards and detail pages use the same links, without third-party widgets.
const socialIcons = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
    <symbol id="social-youtube" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M12 4c-2.1 0-7.4.1-8.8.5C1.9 4.8 1.2 5.7.9 7A29 29 0 0 0 .5 12c0 2 .1 3.7.4 5 .3 1.3 1 2.2 2.3 2.5 1.4.4 6.7.5 8.8.5s7.4-.1 8.8-.5c1.3-.3 2-1.2 2.3-2.5.3-1.3.4-3 .4-5s-.1-3.7-.4-5c-.3-1.3-1-2.2-2.3-2.5C19.4 4.1 14.1 4 12 4Zm-2.5 4v8l7-4Z"/></symbol>
    <symbol id="social-instagram" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.1"><rect x="2.1" y="2.1" width="19.8" height="19.8" rx="5.7"/><circle cx="12" cy="12" r="4.7"/></g><circle cx="18" cy="6.1" r="1.35" fill="currentColor"/></symbol>
    <symbol id="social-linkedin" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M3 1.5h18A1.5 1.5 0 0 1 22.5 3v18a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 21V3A1.5 1.5 0 0 1 3 1.5Zm3.3 3a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM4.7 9.6v10H8v-10Zm5.2 0v10h3.2v-5.2c0-1.5.6-2.3 1.9-2.3 1.2 0 1.6.8 1.6 2.3v5.2h3.2v-5.9c0-2.8-1.2-4.3-3.7-4.3-1.4 0-2.5.7-3.1 1.6V9.6Z"/></symbol>
    <symbol id="social-threads" viewBox="0 0 24 24"><path d="M20.7 8.3C19.8 4 17 1.7 12 1.7 5.9 1.7 3 5.6 3 12s3 10.3 9 10.3c5.1 0 8.3-2.6 8.3-6.1 0-3.2-2.8-5.1-7.2-5.1-3 0-5 1.2-5 3.2 0 1.8 1.5 3 3.5 3 2.9 0 4.5-1.9 4.5-5.6 0-3.4-1.3-5.1-4.1-5.1-1.6 0-2.8.6-3.6 1.8" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  </svg>`;

function socialLinks(item, title = item.titleEn) {
  const links = item.social?.map(url => ({ url })) || item.links;
  if (!item.poster && !links?.length) return '';
  const seen = new Set();
  const anchors = (links || []).map(({ url, label }) => {
    const [name] = networks.find(([, pattern]) => pattern.test(url)) || [];
    if (!name || seen.has(url)) throw new Error(`Invalid or duplicate social post for ${item.id}: ${url}`);
    seen.add(url);
    const detail = label && label !== name ? label : '';
    const description = esc([name, title, detail].filter(Boolean).join(' · '));
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${description}"${detail ? ` title="${esc(detail)}"` : ''}><svg width="16" height="16" aria-hidden="true" focusable="false"><use href="#social-${name.toLowerCase()}"></use></svg>${name}</a>`;
  });
  const film = item.poster ? ` data-film-socials="${esc(item.id)}" data-film-title="${esc(title)}"` : '';
  return `<div class="work-socials"${film}${anchors.length ? '' : ' hidden'}>${anchors.join('')}</div>`;
}

function galleryCard(work, index) {
  return `<article class="work-card" data-work="${esc(work.id)}" data-group="${esc(work.group)}">
          <a class="card-image" href="${workPath(work)}" aria-label="${esc(work.title)} 전체 영상 보기"${exhibitionReference(work, 'ko')}>
            <img src="${esc(work.poster)}" width="1920" height="640" alt="${esc(work.title)} 작품 장면" loading="lazy" decoding="async">
            <span class="card-play" aria-hidden="true">▶</span>
          </a>
          <div class="card-info"><span class="card-index">${number(index)}</span><div>
            <h3><a class="card-title" href="${workPath(work)}">${esc(work.title)}<span class="card-subtitle">${esc(work.subtitle)}</span></a></h3>
            <p class="work-english" lang="en">${esc(work.titleEn)}</p>${exhibitionLine(work, 'ko')}
          </div><div class="card-spec">${seriesByFilm.has(work.id) ? `연작 · ${seriesByFilm.get(work.id).works.length}편` : duration(work.duration)}<br>${work.sound ? 'Sound' : 'Silent'}${work.loop ? ' · Loop' : ''}</div></div>${socialLinks(work)}
        </article>`;
}

function projectCard(project, index, locale, homepage = false) {
  const en = locale === 'en';
  const copy = en ? project.en : project;
  const title = esc(copy.title);
  const image = esc(`/${project.image}`);
  const href = workPath(project, en);
  const alt = esc(copy.imageAlt || `${project.title} 프로젝트 이미지`);
  const action = copy.action ? `<a class="text-link" href="${esc(copy.url)}">${esc(copy.action)} <span aria-hidden="true">→</span></a>` : '';
  const classes = ['work-card', 'project-card'];
  if (homepage && project.aspect === 'cinematic') classes.push('featured');
  if (project.aspect === 'panorama') classes.push('panorama');
  const links = socialLinks(project, copy.title);
  return `<article class="${classes.join(' ')}" data-project="${esc(project.id)}"><a class="${homepage ? 'work-image' : 'project-image'}" href="${href}" aria-label="${copy.action ? title + ' · ' + esc(copy.action) : title}"><img src="${image}" alt="${alt}" loading="lazy" decoding="async"></a><div class="${homepage ? 'work-copy' : 'project-copy'}"><p class="eyebrow" lang="en">${number(index)} / ${esc(project.category)}</p><h3><a href="${href}">${title}</a></h3><p>${esc(copy.description)}</p>${en ? `<p class="${homepage ? 'credit' : 'project-credit'}">${esc(copy.credit)}</p>` : ''}${action}${links}</div></article>`;
}

function developmentCard(item, index, en) {
  const title = esc(item.title);
  const action = esc(en ? item.actionEn : item.action);
  const shows = item.exhibitions.map(name => `<dd lang="en">${esc(name)}</dd>`).join('\n              ');
  return `<article class="development-card" data-dev="${esc(item.id)}">
            <a class="development-demo" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
              <img src="/${esc(item.image)}" alt="" width="440" height="232" loading="lazy" decoding="async">
              <span class="eyebrow" lang="en">${number(index)} / ${esc(item.category)}</span>
              <h3><span lang="en">${title}</span>${en ? '' : ` <small>${esc(item.titleKo)}</small>`}</h3>
              <span class="text-link">${action} <span aria-hidden="true">↗</span></span>
            </a>
            <p>${esc(en ? item.descriptionEn : item.description)}</p>
            <dl>
              <dt>${en ? 'Exhibited at' : '전시 이력'}</dt>
              ${shows}
            </dl>
          </article>`;
}

function replaceBlock(html, name, content) {
  const start = `<!-- ${name}:START -->`;
  const end = `<!-- ${name}:END -->`;
  if (html.split(start).length !== 2 || html.split(end).length !== 2 || html.indexOf(start) >= html.indexOf(end)) {
    throw new Error(`Missing or ambiguous generated block: ${name}`);
  }
  return html.replace(new RegExp(`${start}[\\s\\S]*?${end}`), () => `${start}\n  ${content}\n  ${end}`);
}

function galleryPage(html) {
  html = replaceBlock(html, 'PORTFOLIO_SOCIAL_ICONS', socialIcons);
  html = replaceBlock(html, 'PORTFOLIO_SEO', galleryMetadata());
  html = replaceBlock(html, 'PORTFOLIO_SECTIONS', `<nav class="portfolio-sections" aria-label="포트폴리오 섹션" data-copy-aria="portfolioSections"><a href="#works"><span data-copy="films">영상 작품</span><span class="mono">${number(catalog.works.length - 1)}</span></a><a href="#development"><span data-copy="development">개발</span><span class="mono">${number(development.length - 1)}</span></a><a href="#projects"><span data-copy="projects">전시·프로젝트</span><span class="mono">${number(projects.length - 1)}</span></a></nav>`);
  html = replaceBlock(html, 'PORTFOLIO_FEATURED', `<section id="featured" class="featured" aria-label="대표 작품" data-copy-aria="featured">
        <a class="featured-image" href="${workPath(featured)}" aria-label="${esc(featured.title)} 전체 영상 보기">
          <img src="${esc(featured.poster)}" width="1920" height="640" alt="${esc(featured.title)} 작품 장면" fetchpriority="high">
          <span class="featured-play"><span class="play-icon" aria-hidden="true">▶</span> 전체 영상 보기</span>
          <span class="image-corner">${duration(featured.duration)} / ${featured.resolution.join(' × ')}</span>
        </a>
        <div class="featured-caption"><div><h2>${esc(featured.title)}<span>${esc(featured.subtitle)}</span></h2><p class="work-english" lang="en">${esc(featured.titleEn)} · ${featured.year}</p>${socialLinks(featured)}</div><p>${esc(featured.caption)}</p></div>
      </section>`);
  html = replaceBlock(html, 'PORTFOLIO_COLLECTION', `<div id="work-grid" class="work-grid">\n        ${collection.map(galleryCard).join('\n        ')}\n        </div>`);
  html = replaceBlock(html, 'PORTFOLIO_DEVELOPMENT', `<section id="development" class="projects-section development-section" aria-labelledby="development-title">
        <div class="section-heading"><div><p class="eyebrow">CREATIVE TOOLS</p><h2 id="development-title"><span data-copy="development">개발</span> <sup>${number(development.length - 1)}</sup></h2></div><p class="section-note" data-copy="developmentHint">육대근(DECK)이 미디어아트 전시를 위해 개발한 도구입니다.</p></div>
        <div id="development-grid" class="project-grid">\n          ${development.map((item, index) => developmentCard(item, index, false)).join('\n          ')}\n        </div>
        <template id="development-en">\n          ${development.map((item, index) => developmentCard(item, index, true)).join('\n          ')}\n        </template>
      </section>`);
  html = replaceBlock(html, 'PORTFOLIO_PROJECTS', `<section id="projects" class="projects-section" aria-labelledby="projects-title" data-project-count="${projects.length}">
        <div class="section-heading"><div><p class="eyebrow">EXHIBITIONS &amp; PROJECTS</p><h2 id="projects-title"><span data-copy="projects">전시·프로젝트</span> <sup>${number(projects.length - 1)}</sup></h2></div><p class="section-note" data-copy="projectsHint">전시, 설치, 페스티벌과 오디오비주얼 작업.</p></div>
        <div id="project-grid" class="project-grid">\n          ${projects.map((project, index) => projectCard(project, index, 'ko')).join('\n          ')}\n        </div>
        <template id="projects-en">\n          ${projects.map((project, index) => projectCard(project, index, 'en')).join('\n          ')}\n        </template>
      </section>`);
  for (const [id, value] of [['work-count', number(collection.length - 1)], ['filter-count', `${number(collection.length - 1)} FILMS`], ['artist-question', catalog.artist.intro], ['artist-bio', catalog.artist.bio], ['artist-bio-en', catalog.artist.bioEn]]) {
    const element = new RegExp(`(<(?:p|sup|span)\\b[^>]*id="${id}"[^>]*>)[\\s\\S]*?(<\\/(?:p|sup|span)>)`);
    if (!element.test(html)) throw new Error(`Missing gallery field: ${id}`);
    html = html.replace(element, (_match, open, close) => `${open}${esc(value)}${close}`);
  }
  html = html.replace(/<a\b[^>]*\bid="materials-link"[^>]*>/, tag => tag.replace(/href="[^"]*"/, `href="${esc(catalog.materialsUrl)}"`));
  for (const file of ['styles.css', 'viewer.css', 'works.js', 'app.js', 'posts.js']) {
    const hash = assetHash('works/' + file);
    html = html.replace(new RegExp(`((?:src|href)="${file.replace('.', '\\.')}\\?v=)[^"]+`), (_match, prefix) => prefix + hash);
  }
  return html;
}

// Generate the home and the dedicated gallery from the same public catalog.
const homeTitle = (work, en) => esc(en ? work.titleEn : work.title);
const playIcon = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4.5 20 12 7 19.5Z" fill="currentColor"/></svg>';
const count = values => String(values.length).padStart(2, '0');

function assetHash(file) {
  return createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 10);
}

function homeHero(en) {
  const title = homeTitle(featured, en);
  const label = en ? 'Watch full film' : '전체 영상 보기';
  const media = featured.preview
    ? `<video id="hero-preview" muted playsinline loop preload="none" poster="${esc(featured.poster)}" data-preview="${esc(featured.preview)}?v=${assetHash(featured.preview)}" aria-hidden="true"></video>`
    : `<img src="${esc(featured.poster)}" alt="" fetchpriority="high">`;
  return `<div class="hero-scene" aria-hidden="true">${media}</div>
        <div class="hero-caption">
          <p class="hero-credit" lang="en">${en ? 'DECK' : esc(featured.titleEn)} <span></span> ${esc(featured.year)}</p>
          <h1 id="hero-title">${title}</h1>
          <a class="hero-watch" href="${workPath(featured, en)}" aria-label="${en ? 'Watch full film · ' + title : title + ' 전체 영상 보기'}">
            <span class="hero-play">${playIcon}</span>${label} <span class="mono">${duration(featured.duration)}</span>
          </a>
        </div>
        <div class="scene-actions">
          <button id="preview-toggle" type="button" hidden aria-label="${en ? 'Play preview' : '미리보기 재생'}">
            <svg class="pause-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path stroke="currentColor" stroke-width="2.4" d="M6 3v12M12 3v12"/></svg>
            ${playIcon}
          </button>
          <a class="scroll-link" href="#works" aria-label="${en ? 'Browse all works' : '작품 목록으로'}"><span>Works</span><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M12 3v17m-7-7 7 7 7-7" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></a>
        </div>`;
}

function homeFilm(work, index, en) {
  const locale = en ? 'en' : 'ko';
  const title = homeTitle(work, en);
  const [w, h] = work.resolution;
  const id = esc(work.id);
  const notice = exhibitionReference(work, locale);
  return `<article class="work-card film-tile ${w / h > 2 ? 'panoramic' : 'landscape'}">
          <a data-home-film="${id}" data-group="${esc(work.group)}" href="${workPath(work, en)}" aria-label="${en ? 'Watch ' + title : title + ' 전체 영상 보기'}"${notice}>
            <div class="film-still"><img src="${esc(work.poster)}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"><span class="film-play">${playIcon}</span></div>
            <div class="film-label">
              <span class="mono">${number(index)}</span>
              <div><h3>${title}</h3><p lang="${en ? 'ko' : 'en'}">${esc(en ? work.title : work.titleEn)}</p>${exhibitionLine(work, locale)}</div>
              <span class="mono">${duration(work.duration)}</span>
            </div>
          </a>${socialLinks(work)}
        </article>`;
}

function homeLab(en) {
  const dev = entries.filter(item => item.section === 'dev');
  const summary = item => esc(en ? item.descriptionEn || item.category : item.summary || item.description);
  const repo = item => item.repo ? `<a class="repo" href="${esc(item.repo)}" aria-label="${esc(item.title)} GitHub">GitHub ↗</a>` : '';
  const featuredIds = ['dev-17', 'dev-02', 'dev-09'];
  const cards = featuredIds.map(id => {
    const item = dev.find(item => item.id === id);
    if (!item) throw new Error('Missing featured Dev Lab project ' + id);
    const label = esc(en ? item.actionEn : item.action);
    const action = item.url
      ? `<a class="lab-go" href="${esc(item.url)}">${label} <span aria-hidden="true">↗</span></a>${repo(item)}`
      : `<details id="dome-lab">
              <summary>${en ? 'Tool overview' : '도구 소개'} <span class="expand-mark" aria-hidden="true">+</span></summary>
              <p>${esc(en ? item.detailEn : item.detail)}</p>
              <a class="text-link" href="#contact">${en ? 'Contact the studio' : '제작 문의'} ↘</a>
            </details>`;
    return `<article class="lab-feature" data-dev="${esc(id)}">
            <img src="/${esc(item.image)}" alt="" width="440" height="232" loading="lazy">
            <p class="eyebrow">${esc(item.category)}</p>
            <h3>${esc(item.title)}</h3>
            <p>${summary(item)}</p>
            <div class="lab-actions">${action}</div>
          </article>`;
  });
  const rows = dev.filter(item => !featuredIds.includes(item.id)).map(item => {
    const title = esc(item.title);
    const link = item.url ? `<a href="${esc(item.url)}">${title} <span aria-hidden="true">↗</span></a>` : title;
    return `<article class="lab-item" data-dev="${esc(item.id)}">
            <h3>${link}</h3>
            <p>${summary(item)}</p>${repo(item) || `<span class="lab-category">${esc(item.category)}</span>`}
          </article>`;
  });
  return `<div class="lab-features">
          ${cards.join('\n          ')}
        </div>
        <details class="lab-archive">
          <summary><span class="when-closed">${en ? `View all ${dev.length} projects` : `개발 프로젝트 ${dev.length}개 전체 보기`}</span><span class="when-open">${en ? 'Show featured projects only' : '대표 프로젝트만 보기'}</span><span aria-hidden="true" class="expand-mark">+</span></summary>
          ${rows.join('\n          ')}
        </details>`;
}

function homePage(html, en) {
  html = replaceBlock(html, 'HOME_FEATURED', homeHero(en));
  html = replaceBlock(html, 'HOME_FILMS', collection.map((work, i) => homeFilm(work, i, en)).join('\n        '));
  html = replaceBlock(html, 'HOME_PROJECTS', projects.map((project, i) => projectCard(project, i, en ? 'en' : 'ko', true)).join('\n        '));
  html = replaceBlock(html, 'HOME_LAB', homeLab(en));
  html = replaceBlock(html, 'HOME_ACADEMY', entries.filter(p => p.section === 'academy').map(p =>
    `<div><h4>${esc(p.title)}</h4><p>${esc(en ? p.descriptionEn : p.description)}</p></div>`).join('\n          '));
  html = replaceBlock(html, 'HOME_SOCIAL_ICONS', socialIcons);
  html = html.replace(/(<sup id="work-count">)\d+/, (_, tag) => tag + count(collection))
             .replace(/(<sup id="project-count">)\d+/, (_, tag) => tag + count(projects))
             .replace(/(<link rel="preload" as="image" href=")[^"]+"/, (_, tag) => tag + esc(featured.poster) + '"')
             .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+"/g, (_, tag) => tag + esc(new URL(featured.poster, canonical).href) + '"');
  for (const file of ['works/home.css', 'works/viewer.css', 'works/app.js', 'works/posts.js', 'works/home.js', 'en/script.js']) {
    const prefix = `"/${file}?v=`;
    if (!html.includes(prefix)) throw new Error(`Missing homepage asset: ${file}`);
    html = html.replace(new RegExp(`${prefix.replace(/[.?]/g, '\\$&')}[^"]+`), () => prefix + assetHash(file));
  }
  return html;
}

function profilePage(html) {
  html = html.replace(/(src="\/en\/script\.js\?v=)[^"]+/, (_, prefix) => prefix + assetHash('en/script.js'));
  const artist = catalog.artist;
  const bio = ['ko', 'en'].map(lang => {
    const en = lang === 'en';
    return `<div class="artist-bio" data-bio="${lang}" lang="${lang}">
                <h2>${esc(en ? artist.introEn : artist.intro)}</h2>
                <p>${esc(en ? artist.bioEn : artist.bio)}</p>
                <a href="${en ? '/works/?lang=en' : '/works/'}">${en ? 'View works' : '작품 보기'} <span aria-hidden="true">↗</span></a>
            </div>`;
  }).join('\n            ');
  html = replaceBlock(html, 'PROFILE_BIO', bio);

  const filters = new Map([['all', '전체'], ['training', '강의·코칭'], ...careerSections.map(s => [s.id, s.label])]);
  const counts = new Map([...filters.keys()].map(key => [key, 0]));
  const seen = new Set();
  const sections = careerSections.map(section => {
    const rows = section.records.map(([id, host, title, role, tags = '']) => {
      const groups = [section.id, ...tags.split(' ').filter(Boolean)];
      if (seen.has(id) || !/^[\w-]+$/.test(id) || !host || !title || !role) throw new Error(`Invalid career record: ${id}`);
      seen.add(id);
      for (const key of new Set(['all', ...groups])) {
        if (!filters.has(key)) throw new Error(`Unknown profile filter: ${key}`);
        counts.set(key, counts.get(key) + 1);
      }
      return `<article class="career-card" data-record-id="${esc(id)}" data-groups="${esc(groups.join(' '))}">
                        <h4>${esc(host)}</h4>
                        <div><p>${esc(title)}</p><p class="career-role">${esc(role)}</p></div>
                    </article>`;
    });
    return `<section class="career-lane" data-lane="${esc(section.id)}">
                    <h3>${esc(section.label)}</h3>
                    ${rows.join('\n                    ')}
                </section>`;
  });
  const buttons = Array.from(filters, ([key, label]) =>
    `<button class="filter-btn" type="button" data-filter="${esc(key)}" aria-pressed="${key === 'all'}">${esc(label)} <span>${counts.get(key)}</span></button>`);
  html = replaceBlock(html, 'PROFILE_FILTERS', buttons.join('\n                '));
  return replaceBlock(html, 'PROFILE_CAREER', sections.join('\n                '));
}

let stale = false;
function sync(file, updated) {
  const target = path.join(root, file);
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === updated) return;
  if (process.argv.includes('--check')) { console.error(`Stale portfolio content: ${file}`); stale = true; }
  else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, updated);
  }
}
const shared = { esc, assetHash, socialIcons, socialLinks, duration };
const routes = new Set();
for (const items of [collection, projects]) {
  for (const [index, item] of items.entries()) {
    for (const locale of ['ko','en']) {
      const route = workPath(item, locale === 'en');
      if (!/^\/works\/[a-z0-9-]+\/(en\/)?$/.test(route) || routes.has(route)) {
        throw new Error('Invalid or duplicate work route ' + route);
      }
      routes.add(route);
      const page = item.id === 'project-09'
        ? renderSumgyeol(locale, item, shared)
        : renderWork(items, index, locale, shared);
      sync(route.slice(1) + 'index.html', page);
    }
  }
}
sync('works/index.html', galleryPage(fs.readFileSync(path.join(root, 'works/index.html'), 'utf8')));
sync('about-deck.html', profilePage(fs.readFileSync(path.join(root, 'about-deck.html'), 'utf8')));
for (const [file, en] of [['index.html', false], ['en/index.html', true]]) {
  sync(file, homePage(fs.readFileSync(path.join(root, file), 'utf8'), en));
}
if (process.argv.includes('--print-routes')) console.log(JSON.stringify([...routes]));
if (stale) process.exitCode = 1;
