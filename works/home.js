(() => {
  'use strict';

  const en = document.documentElement.lang === 'en';
  const header = document.querySelector('.home-chrome');
  const viewer = document.getElementById('viewer');
  const lightbox = document.getElementById('image-viewer');
  const video = document.getElementById('hero-preview');
  const toggle = document.getElementById('preview-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // The poster and normal Works links also work without the enhancement.
  function initPreview() {
    let wantsMotion = !motion.matches && !navigator.connection?.saveData;
    let visible = false;
    const label = () => {
      toggle.classList.toggle('is-playing', !video.paused);
      toggle.setAttribute('aria-label', video.paused
        ? (en ? 'Play preview' : '미리보기 재생')
        : (en ? 'Pause preview' : '미리보기 일시정지'));
    };
    const sync = () => {
      if (!wantsMotion || !visible || document.hidden || viewer.open || lightbox.open) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) video.src = video.dataset.preview;
      video.muted = true;
      video.play().catch(label);
    };
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    video.addEventListener('error', () => {
      toggle.hidden = true;
      wantsMotion = false;
      video.removeAttribute('src');
      video.load();
    }, { once: true });
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      wantsMotion = video.paused;
      visible = true;
      sync();
    });
    motion.addEventListener('change', () => {
      wantsMotion = !motion.matches && !navigator.connection?.saveData;
      sync();
    });
    let visibility;
    function observePreview() {
      visibility?.disconnect();
      visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }, { rootMargin: `-${header.offsetHeight + 1}px 0px 0px` });
      visibility.observe(video);
    }
    observePreview();
    window.addEventListener('resize', observePreview);
    const observer = new MutationObserver(sync);
    for (const dialog of [viewer, lightbox]) {
      observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
    }
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    window.addEventListener('pagehide', () => video.pause());
  }

  // A narrow band below the sticky header tracks reading position without changing the URL.
  function initSectionNav() {
    const links = header.querySelectorAll('.dx-nav-links a[href^="#"]');
    const sections = document.querySelectorAll('main > section[id]');
    let observer;
    function observe() {
      observer?.disconnect();
      const height = document.documentElement.clientHeight;
      // Contact can be shorter than the remaining space on very tall screens.
      const lastTop = height - document.getElementById('contact').offsetHeight - document.querySelector('.dx-footer').offsetHeight;
      const line = Math.max(lastTop + 2, Math.round(header.offsetHeight + (height - header.offsetHeight) / 3));
      observer = new IntersectionObserver(() => {
        const section = Array.from(sections).find(el => el.getBoundingClientRect().bottom > line);
        for (const link of links) {
          if (section && link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }, { rootMargin: `-${line}px 0px ${line + 1 - height}px 0px` });
      for (const section of sections) observer.observe(section);
    }
    observe();
    window.addEventListener('resize', observe);
  }

  // Maintain legacy inbound links to the education program inside About.
  function openSection() {
    if (location.hash === '#solutions' || location.hash === '#dome-lab') {
      document.getElementById(location.hash.slice(1)).open = true;
    }
  }
  openSection();
  window.addEventListener('hashchange', openSection);
  document.querySelector('a[href="#solutions"]').addEventListener('click', () => {
    document.getElementById('solutions').open = true;
  });

  if (window.PORTFOLIO && viewer.showModal) document.querySelector('.film-filters').hidden = false;

  // Internal exhibition images open in place. Real project pages and films keep their own links.
  const image = lightbox.querySelector('img');
  document.getElementById('project-archive-grid').addEventListener('click', event => {
    const link = event.target.closest('a.work-image');
    if (!link || !lightbox.showModal || event.defaultPrevented || event.button > 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const poster = link.querySelector('img');
    if (poster.src !== link.href) return;
    event.preventDefault();
    image.alt = poster.alt;
    image.src = link.href;
    document.getElementById('image-title').textContent = link.closest('article').querySelector('h3').textContent;
    lightbox.showModal();
    document.body.classList.add('viewer-open');
  });
  lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('close', () => {
    image.removeAttribute('src');
    document.body.classList.remove('viewer-open');
  });

  if ('IntersectionObserver' in window) {
    initSectionNav();
    if (video) initPreview();
  }
})();
