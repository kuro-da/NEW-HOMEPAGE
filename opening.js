(() => {
  const opening = document.getElementById('mb-opening');
  if (!opening || typeof opening.showModal !== 'function') return;

  const replay = new URLSearchParams(location.search).get('intro') === '1';
  try {
    if (!replay && sessionStorage.getItem('mb-opening-seen')) return;
  } catch {}

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeButton = opening.querySelector('button');
  const [city, people] = opening.querySelectorAll('video');
  let closing = false;
  let timer;
  let nextShot;

  function finish(restoreFocus = false) {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    clearTimeout(nextShot);
    city.pause();
    people.pause();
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
  if (!reducedMotion) {
    city.src = city.dataset.src;
    people.preload = 'auto';
    people.src = people.dataset.src;
    city.play().catch(() => {});
    nextShot = setTimeout(() => people.play().catch(() => {}), 1500);
  }
  timer = setTimeout(finish, reducedMotion ? 3300 : 5950);
})();
