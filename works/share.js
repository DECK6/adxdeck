(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const en = document.documentElement.lang === 'en';
  const copy = $('#copy-link');
  const label = copy.querySelector('span');
  const original = label.textContent;
  let reset;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const url = $('link[rel="canonical"]').href;
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = en ? 'Copied' : '복사됨';
      clearTimeout(reset);
      reset = setTimeout(() => { label.textContent = original; }, 2200);
    } catch {
      // Some in-app browsers disable clipboard access. Offer the exact address to select.
      const field = $('.share input') || document.createElement('input');
      field.setAttribute('aria-label', en ? 'Artwork link' : '작품 주소');
      field.readOnly = true;
      field.value = url;
      copy.after(field);
      field.select();
    }
  });
})();
