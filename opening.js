(() => {
  const opening = document.getElementById('mb-opening');
  if (!opening || typeof opening.showModal !== 'function') return;

  if (new URLSearchParams(location.search).get('intro') !== '1') return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeButton = opening.querySelector('button');
  const shots = [...opening.querySelectorAll('video')];
  const shotTimers = [];
  let closing = false;
  let timer;

  function finish(restoreFocus = false) {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    shotTimers.forEach(clearTimeout);
    shots.forEach((shot) => shot.pause());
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

  for (const photo of opening.querySelectorAll('img[data-src]')) photo.src = photo.dataset.src;
  opening.showModal();
  closeButton.addEventListener('click', () => finish(true));
  opening.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish(true);
  });
  if (!reducedMotion) {
    shots.forEach((shot, index) => {
      shot.poster = shot.dataset.poster;
      shot.preload = 'auto';
      shot.src = shot.dataset.src;
      shotTimers.push(setTimeout(() => shot.play().catch(() => {}), [1550, 3050][index]));
    });
  }
  timer = setTimeout(finish, reducedMotion ? 3300 : 7600);
})();
