(() => {
  const opening = document.getElementById('mb-opening');
  if (!opening || typeof opening.showModal !== 'function') return;

  const replay = new URLSearchParams(location.search).get('intro') === '1';
  try {
    if (!replay && sessionStorage.getItem('mb-opening-seen')) return;
  } catch {}

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeButton = opening.querySelector('button');
  const video = opening.querySelector('video');
  let closing = false;
  let timer;

  function finish(restoreFocus = false) {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    video.pause();
    opening.classList.add('is-leaving');
    setTimeout(() => {
      opening.close();
      if (restoreFocus) {
        const title = document.querySelector('main h1');
        title?.setAttribute('tabindex', '-1');
        title?.focus({ preventScroll: true });
      }
    }, reducedMotion ? 0 : 240);
  }

  opening.showModal();
  try { sessionStorage.setItem('mb-opening-seen', '1'); } catch {}
  closeButton.addEventListener('click', () => finish(true));
  opening.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish(true);
  });
  if (!reducedMotion && video.dataset.src) {
    video.src = video.dataset.src;
    video.play().catch(() => {});
  }
  timer = setTimeout(finish, reducedMotion ? 3300 : 4850);
})();
