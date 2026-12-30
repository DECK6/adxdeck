(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const video = $('#film');
  if (!video) return;
  const play = $('.start');
  const error = $('#error');
  const reveal = () => { play.hidden = true; video.controls = true; };
  const failed = () => { reveal(); error.hidden = false; };
  video.addEventListener('error', failed);
  video.querySelector('source').addEventListener('error', failed);
  video.addEventListener('playing', () => { reveal(); error.hidden = true; });
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => {
    reveal();
    video.focus({ preventScroll: true });
    video.play().catch(reason => {
      if (reason.name !== 'AbortError' && reason.name !== 'NotAllowedError') failed();
    });
  });
  $('.note-switch').hidden = false;
  const switches = document.querySelectorAll('[data-language]');
  for (const button of switches) {
    button.addEventListener('click', () => {
      for (const note of document.querySelectorAll('[data-note]')) {
        note.hidden = note.dataset.note !== button.dataset.language;
      }
      for (const other of switches) other.setAttribute('aria-pressed', String(other === button));
    });
  }
})();
