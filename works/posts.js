(() => {
  'use strict';
  // Existing public links in the HTML always win. A response can only supply IDs.
  const endpoint = 'https://dexa-works-posts.dexa-art.workers.dev/v1/films.json';
  const platforms = [
    ['YouTube','https://www.youtube.com/watch?v=',/^[\w-]{11}$/, ''],
    ['Instagram','https://www.instagram.com/dexaart/',/^(?:reel|p)\/[\w-]{1,64}$/, '/'],
    ['LinkedIn','https://www.linkedin.com/feed/update/urn:li:',/^(?:activity|ugcPost):\d{1,22}$/, '/'],
    ['Threads','https://www.threads.com/@dexaart/post/',/^[\w-]{1,64}$/, '']
  ];
  const rows = Array.from(document.querySelectorAll('[data-film-socials]'));
  const missing = row => row.querySelectorAll('a').length < platforms.length;

  function fill(row, data) {
    const slug = row.dataset.filmSocials;
    const current = Array.from(row.querySelectorAll('a'));
    const anchors = platforms.map(([,prefix]) => current.find(a => a.href.startsWith(prefix)));
    for (const [index, [name,prefix,pattern,suffix]] of platforms.entries()) {
      if (anchors[index]) continue;
      const service = name.toLowerCase();
      const code = service === 'youtube' ? data.youtube?.[slug] : data.native?.[slug]?.[service];
      if (typeof code !== 'string' || !pattern.test(code)) continue;
      const link = document.createElement('a');
      link.href = prefix + code + suffix;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', name + ' · ' + row.dataset.filmTitle);
      link.innerHTML = `<svg width="16" height="16" aria-hidden="true" focusable="false"><use href="#social-${service}"></use></svg>${name}`;
      row.insertBefore(link, anchors.slice(index + 1).find(Boolean) || null);
      row.hidden = false;
    }
  }

  let timer;
  let loading = false;
  async function refresh() {
    clearTimeout(timer);
    if (document.hidden || loading || !rows.some(missing)) return;
    loading = true;
    try {
      const response = await fetch(endpoint, {
        credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(9000)
      });
      if (!response.ok) return;
      const data = await response.json();
      for (const row of rows) if (missing(row)) fill(row, data);
    } catch {
      // A channel outage or blocked third-party request must not interrupt the gallery.
    } finally {
      loading = false;
      if (!document.hidden && rows.some(missing)) timer = setTimeout(refresh, 125000);
    }
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  refresh();
})();
