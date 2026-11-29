(() => {
  const opening = document.getElementById('mb-opening');
  const slider = document.querySelector('.slider .slides');
  if (!opening || !slider || typeof opening.show !== 'function') return;

  const params = new URLSearchParams(location.search);
  if (params.get('intro') !== '1') return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const closeButton = opening.querySelector('button');
  const photo = opening.querySelector('img');
  const video = opening.querySelector('video');
  const scenes = new Map([
    ['morning', ['assets/video/poster/pd-sunrise.jpg', 'assets/video/pd-sunrise.mp4']],
    ['crossing', ['assets/video/poster/pd-crossing.jpg', 'assets/video/pd-crossing.mp4']],
    ['team', ['assets/video/poster/pd-team.jpg', 'assets/video/pd-team.mp4']],
    ['hands', ['assets/video/poster/sp-night.jpg', 'assets/video/sp-night.mp4']],
    ['office', ['assets/office-2026/office-11-800.webp']],
    ['field', ['assets/vision-local-rice.jpg']],
  ]);
  const [imageUrl, videoUrl] = scenes.get(params.get('scene')) || [photo.dataset.src, video.dataset.src];
  const hero = slider.querySelector('.h1-in');
  let closing = false;
  let timer;

  function finish(restoreFocus = false) {
    if (closing) return;
    closing = true;
    clearTimeout(timer);
    if (restoreFocus) opening.classList.add('is-skipping');
    opening.classList.add('is-leaving');
    slider.classList.add('opening-reveal');
    if (restoreFocus) slider.classList.add('opening-skip');
    setTimeout(() => {
      video.pause();
      opening.close();
      if (hero) hero.inert = false;
      slider.classList.remove('opening-active', 'opening-reveal', 'opening-skip');
      if (restoreFocus) {
        const title = document.querySelector('main h1');
        title?.setAttribute('tabindex', '-1');
        title?.focus({ preventScroll: true });
      }
    }, reducedMotion ? 0 : restoreFocus ? 240 : 3000);
  }

  photo.src = imageUrl;
  slider.prepend(opening);
  slider.classList.add('opening-active');
  if (hero) hero.inert = true;
  opening.show();
  closeButton.addEventListener('click', () => finish(true));
  opening.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish(true);
  });
  if (!reducedMotion && videoUrl) {
    video.addEventListener('playing', () => opening.classList.add('has-video'), { once: true });
    video.src = videoUrl;
    video.play().catch(() => {});
  }
  timer = setTimeout(finish, reducedMotion ? 2700 : 5500);
})();
