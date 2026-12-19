(() => {
  const $ = selector => document.querySelector(selector);
  const film = $('#film');
  const source = film.querySelector('source');
  const start = $('.start');
  const sequence = $('#sequence');
  const label = sequence.querySelector('span:last-child');
  const playAll = label.textContent;
  const message = $('#error');
  const links = [...document.querySelectorAll('.song')];
  const languages = [...document.querySelectorAll('.languages a')];
  const initial = links.findIndex(link => link.hasAttribute('aria-current'));
  let current = initial;
  let continuous = false;
  let request = 0;

  function setSequence(enabled) {
    continuous = enabled;
    sequence.setAttribute('aria-pressed', String(enabled));
    label.textContent = enabled ? sequence.dataset.stop : playAll;
  }

  function showError() {
    setSequence(false);
    message.hidden = false;
    start.hidden = true;
    film.controls = true;
  }

  function showCover() {
    film.controls = false;
    start.hidden = false;
  }

  async function play() {
    const token = ++request;
    message.hidden = true;
    start.hidden = true;
    film.controls = true;
    try {
      await film.play();
    } catch (error) {
      if (request !== token || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        showCover();
      } else {
        showError();
      }
    }
  }

  function select(index, { autoplay = false, updateUrl = true, reveal = false } = {}) {
    const link = links[index];
    const song = link.dataset.song;
    const hash = '#song-' + song;
    if (index !== current) {
      request++;
      film.pause();
      links[current].removeAttribute('aria-current');
      current = index;
      link.setAttribute('aria-current', 'true');
      film.poster = link.querySelector('img').src;
      source.src = link.href;
      message.querySelector('a').href = link.href;
      $('#stage-title').textContent = link.querySelector('.song-name').textContent;
      $('#scene').textContent = link.dataset.caption;
      $('#index').textContent = song;
      $('#time').textContent = link.querySelector('.length').textContent;
      message.hidden = true;
      showCover();
      film.load();
    } else if (autoplay && film.currentTime) {
      film.currentTime = 0;
    }
    for (const language of languages) language.hash = hash;
    if (updateUrl && location.hash !== hash) history.replaceState(null, '', hash);
    if (autoplay) play();
    if (reveal) {
      $('#stage').scrollIntoView({ block: 'start' });
      film.focus({ preventScroll: true });
    }
  }

  function fromAddress() {
    const found = links.findIndex(link => location.hash === '#song-' + link.dataset.song);
    setSequence(false);
    select(found < 0 ? initial : found, { updateUrl: false });
  }

  for (const [index, link] of links.entries()) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      setSequence(false);
      select(index, { autoplay: true, reveal: true });
    });
  }
  start.addEventListener('click', play);
  $('#prev').addEventListener('click', () => select((current + links.length - 1) % links.length, { autoplay: true }));
  $('#next').addEventListener('click', () => select((current + 1) % links.length, { autoplay: true }));
  sequence.addEventListener('click', () => {
    if (continuous) {
      setSequence(false);
      film.pause();
    } else {
      setSequence(true);
      select(0, { autoplay: true, reveal: true });
    }
  });
  film.addEventListener('ended', () => {
    if (continuous && current < links.length - 1) {
      select(current + 1, { autoplay: true });
    } else {
      setSequence(false);
      showCover();
    }
  });
  source.addEventListener('error', showError);
  film.addEventListener('error', showError);
  window.addEventListener('hashchange', fromAddress);
  $('.transport').hidden = false;
  sequence.hidden = false;
  showCover();
  fromAddress();
})();
