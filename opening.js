(() => {
  const opening = document.getElementById('mb-opening');
  if (!opening || typeof opening.showModal !== 'function') return;

  if (new URLSearchParams(location.search).get('intro') !== '1') return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeButton = opening.querySelector('button');
  const photo = opening.querySelector('img');
  const video = opening.querySelector('video');
  let closing = false;
  let timer;

  function finish(restoreFocus = false) {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    if (restoreFocus) opening.classList.add('is-skipping');
    opening.classList.add('is-leaving');
    setTimeout(() => {
      video.pause();
      opening.close();
      if (restoreFocus) {
        const title = document.querySelector('main h1');
        title?.setAttribute('tabindex', '-1');
        title?.focus({ preventScroll: true });
      }
    }, reducedMotion ? 0 : restoreFocus ? 240 : 3000);
  }

  photo.src = photo.dataset.src;
  opening.showModal();
  closeButton.addEventListener('click', () => finish(true));
  opening.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish(true);
  });
  if (!reducedMotion) {
    video.addEventListener('playing', () => opening.classList.add('has-video'), { once: true });
    video.src = video.dataset.src;
    video.play().catch(() => {});
  }
  timer = setTimeout(finish, reducedMotion ? 2700 : 5500);
})();
