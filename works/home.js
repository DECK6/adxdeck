(() => {
  'use strict';

  const en = document.documentElement.lang === 'en';
  const header = document.querySelector('.home-chrome');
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
      if (!wantsMotion || !visible || document.hidden) {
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

  if ('IntersectionObserver' in window) {
    initSectionNav();
    if (video) initPreview();
  }
})();
