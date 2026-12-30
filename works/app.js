(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const home = document.documentElement.dataset?.page === 'home';
  const pageLocale = home ? document.documentElement.lang
    : new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ko';
  const ui = {
    ko: {
      skip: '작품 목록으로 건너뛰기', home: 'DEXA 홈페이지', navigation: '주요 메뉴',
      works: '작품', artist: '작가', collaboration: '협업', pageLanguage: '페이지 언어',
      portfolioSections: '포트폴리오 섹션', films: '영상 작품', projects: '전시·프로젝트',
      projectsHint: '전시, 설치, 페스티벌과 오디오비주얼 작업.',
      openingTitle: '빛과 소리로<br>남은 움직임.', openingAside: '보이지 않는 힘이<br>하나의 장면이 되는 순간.',
      featured: '대표 작품', watch: '전체 영상 보기', collection: '영상 작품',
      collectionHint: '장면을 선택해 전체 영상을 감상하세요.', filters: '작품 분류',
      all: '전체', confluence: '합류', individual: '개별 작품',
      collectionContext: '표기된 재생 시간은 현재 감상용 파일 기준입니다. 작품은 전시·상영 환경에 맞춰 조정하거나 확장할 수 있습니다.',
      alternateBio: 'Artist bio in English', visit: 'DEXA 방문 <span aria-hidden="true">↗</span>',
      collaborationTitle: '화면 너머의 공간으로.',
      collaborationBody: 'AI를 활용한 아나모픽 영상 제작과 커브드 스크린에 맞춘 출력을 돕는 제작 도구입니다. 미디어월 파일럿, 아티스트 워크숍, 스크린 사양에 맞춘 작품 제작을 함께 논의합니다.',
      demo: '소개와 데모 보기 <span aria-hidden="true">↗</span>', demoAria: 'Anamorphic Sim 소개와 데모 새 창에서 보기', demoAlt: 'Anamorphic Sim의 아나모픽 제작 화면',
      contactTitle: '작품과 공간이 만날 때.', contactBody: '작품 검토와 전시·제작 협업 문의',
      materials: '전시·상영 자료 문의 <span aria-hidden="true">↗</span>',
      view: title => `${title} 전체 영상 보기`,
      still: title => `${title} 작품 장면`
    },
    en: {
      skip: 'Skip to works', home: 'DEXA home', navigation: 'Main navigation',
      works: 'Works', artist: 'Artist', collaboration: 'Collaboration', pageLanguage: 'Page language',
      portfolioSections: 'Portfolio sections', films: 'Films', projects: 'Exhibitions & Projects',
      projectsHint: 'Exhibitions, installations, festivals and audiovisual work.',
      openingTitle: 'Motion held<br>in light and sound.', openingAside: 'When invisible forces<br>become a scene.',
      featured: 'Featured work', watch: 'Watch full film', collection: 'Films',
      collectionHint: 'Select a scene to watch the full film.', filters: 'Filter films',
      all: 'All', confluence: 'Confluence', individual: 'Individual films',
      collectionContext: 'Durations describe the current preview files. Works can be adapted or extended for exhibition and screening environments.',
      alternateBio: 'Artist bio in Korean', visit: 'Visit DEXA <span aria-hidden="true">↗</span>',
      collaborationTitle: 'Beyond the screen.',
      collaborationBody: 'Anamorphic Sim is a production tool for creating anamorphic video with AI and preparing output for curved screens. Get in touch about media wall pilots, artist workshops and work adapted to your screen specifications.',
      demo: 'Explore the tool and demo <span aria-hidden="true">↗</span>', demoAria: 'Explore Anamorphic Sim and its demo in a new tab', demoAlt: 'Anamorphic Sim production interface',
      contactTitle: 'When works meet spaces.', contactBody: 'Artwork review, exhibitions and production collaborations',
      materials: 'Request exhibition and screening materials <span aria-hidden="true">↗</span>',
      view: title => `Watch ${title} in full`,
      still: title => `Still from ${title}`
    }
  };
  const copy = ui[pageLocale];

  const cards = Array.from(document.querySelectorAll(home ? '[data-home-film]' : '[data-work]'));
  const filmId = card => card.dataset.homeFilm || card.dataset.work;
  const detailPath = id => '/works/' + encodeURIComponent(id) + (pageLocale === 'en' ? '/en/' : '/');

  // Only a known card can be a legacy deep link. Leave section anchors alone.
  function followHash() {
    if (location.hash.startsWith('#work=')) {
      let id;
      try { id = decodeURIComponent(location.hash.slice(6)); } catch { /* Keep the gallery usable. */ }
      if (id && cards.some(card => filmId(card) === id)) {
        const query = new URLSearchParams(location.search);
        query.delete('lang');
        location.replace(detailPath(id) + (query.size ? '?' + query : ''));
        return true;
      }
    }
    updateLanguageLinks();
    return false;
  }

  if (followHash()) return;
  window.addEventListener('hashchange', followHash);
  document.documentElement.lang = pageLocale;
  document.querySelectorAll('[data-copy]').forEach(element => { element.innerHTML = copy[element.dataset.copy]; });
  document.querySelectorAll('[data-copy-aria]').forEach(element => { element.setAttribute('aria-label', copy[element.dataset.copyAria]); });
  document.querySelectorAll('[data-copy-alt]').forEach(element => { element.alt = copy[element.dataset.copyAlt]; });

  function updateLanguageLinks() {
    document.querySelectorAll('[data-page-language]').forEach(link => {
      if (home) {
        const target = link.dataset.pageLanguage === 'en' ? '/en/' : '/';
        // The two legacy homepages used #studio for different sections.
        const hash = location.hash === '#studio' ? '#' + $('#studio').parentElement.id : location.hash;
        link.href = target + hash;
        return;
      }
      const query = new URLSearchParams(location.search);
      if (link.dataset.pageLanguage === 'en') query.set('lang', 'en');
      else query.delete('lang');
      link.href = `${location.pathname}${query.size ? `?${query}` : ''}${location.hash}`;
      link.setAttribute('aria-current', link.dataset.pageLanguage === pageLocale ? 'page' : 'false');
    });
  }

  if (!home && pageLocale === 'en') {
    const data = window.PORTFOLIO;
    const byId = new Map(data.works.map(work => [work.id, work]));
    const featured = byId.get(data.featured) || data.works[0];
    $('#project-grid').innerHTML = $('#projects-en').innerHTML;
    const canonical = 'https://dexa.art/works/?lang=en';
    const title = `Media art works | ${data.artist.nameEn} · DEXA`;
    const description = `Explore ${data.works.length} films and ${$('#projects').dataset.projectCount} exhibitions and projects by ${data.artist.nameEn}, including Ink Breath, Gyeol and Harmonograph. Contact the artist about exhibitions, screenings and production collaborations.`;
    document.title = title;
    $('link[rel="canonical"]').href = canonical;
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) $(selector).setAttribute('content', title);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) $(selector).setAttribute('content', description);
    $('meta[property="og:locale"]').setAttribute('content', 'en_US');
    $('meta[property="og:url"]').setAttribute('content', canonical);
    $('meta[property="og:image:alt"]').setAttribute('content', copy.still(featured.titleEn));
    const schema = JSON.parse($('script[type="application/ld+json"]').textContent);
    const person = schema['@graph'].find(item => item['@type'] === 'Person');
    person.name = data.artist.nameEn;
    person.description = data.artist.bioEn;
    const collection = schema['@graph'].find(item => item['@type'] === 'CollectionPage');
    Object.assign(collection, { '@id': canonical, url: canonical, name: title, description, inLanguage: 'en' });
    for (const { item } of collection.mainEntity.itemListElement) {
      const work = byId.get(new URL(item.url).pathname.split('/')[2]);
      const url = 'https://dexa.art' + detailPath(work.id);
      Object.assign(item, { '@id': url, url, name: work.titleEn, alternateName: work.title, description: work.captionEn });
    }
    $('script[type="application/ld+json"]').textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
    $('.wordmark').href = '/en/';

    // Translate in place. Filtering must retain focus, real links and newly published posts.
    const translate = (root, work, isFeatured) => {
      const image = root.querySelector(isFeatured ? '.featured-image' : '.card-image');
      const title = root.querySelector(isFeatured ? 'h2' : '.card-title');
      const secondary = root.querySelector('.work-english');
      image.href = detailPath(work.id);
      image.setAttribute('aria-label', copy.view(work.titleEn));
      image.querySelector('img').alt = copy.still(work.titleEn);
      if (!isFeatured) title.href = image.href;
      title.textContent = work.titleEn;
      if (work.subtitleEn && !work.titleEn.toLowerCase().endsWith(work.subtitleEn.toLowerCase())) {
        const subtitle = document.createElement('span');
        if (!isFeatured) subtitle.className = 'card-subtitle';
        subtitle.textContent = work.subtitleEn;
        title.append(subtitle);
      }
      secondary.lang = 'ko';
      secondary.textContent = work.title + (isFeatured ? ' · ' + work.year : '');
      const notice = root.querySelector('.work-exhibition');
      if (notice) notice.textContent = work.exhibition.en;
    };
    for (const card of cards) translate(card, byId.get(filmId(card)), false);
    translate($('#featured'), featured, true);
    $('.featured-caption > p').textContent = featured.captionEn;
    $('.featured-play').lastChild.textContent = ' ' + copy.watch;
    $('#artist-name').textContent = data.artist.nameEn;
    $('#artist-signature').textContent = data.artist.nameEn;
    $('#artist-question').textContent = data.artist.introEn;
    $('#artist-bio').textContent = data.artist.bioEn;
    $('#artist-bio-en').textContent = data.artist.bio;
    $('#artist-bio-en').lang = 'ko';
    $('#artist-picture').alt = 'Portrait of ' + data.artist.nameEn;
  }

  const filters = document.querySelectorAll('[data-filter]');
  for (const button of filters) {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      let count = 0;
      for (const card of cards) {
        const show = filter === 'all' || card.dataset.group === filter;
        card.closest('article').hidden = !show;
        if (show) count++;
      }
      $(home ? '#work-count' : '#filter-count').textContent =
        String(count).padStart(2, '0') + (home ? '' : ' FILMS');
      for (const other of filters) other.setAttribute('aria-pressed', String(other === button));
    });
  }
  if (home) $('.film-filters').hidden = false;
})();
