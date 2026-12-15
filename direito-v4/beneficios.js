(() => {
  const feature = document.querySelector('.vi-feature');
  const pages = document.querySelector('.vi-pages');
  if (!feature || !pages) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const slides = [...feature.querySelectorAll('.vi-slide')];
  const deckControls = feature.querySelector('.vi-deck-controls');
  const pause = deckControls.querySelector('[data-vi-pause]');
  const next = deckControls.querySelector('[data-vi-next]');
  const count = deckControls.querySelector('.vi-count');
  const status = feature.querySelector('[data-vi-status]');
  let slideIndex = 0;
  let rotationTimer;
  let inView = false;
  let paused = false;

  function scheduleRotation() {
    window.clearTimeout(rotationTimer);
    if (paused || reducedMotion.matches || !inView || document.hidden) return;
    rotationTimer = window.setTimeout(advance, 5000);
  }

  function advance(announce = false) {
    slides[slideIndex].classList.remove('is-current');
    slides[slideIndex].setAttribute('aria-hidden', 'true');
    slideIndex = (slideIndex + 1) % slides.length;
    const current = slides[slideIndex];
    current.classList.add('is-current');
    current.removeAttribute('aria-hidden');
    count.textContent = `${slideIndex + 1} / ${slides.length}`;
    if (announce) {
      const caption = current.querySelector('figcaption');
      const name = caption.querySelector('strong')?.textContent ?? caption.querySelector('img').alt;
      status.textContent = `${name} · ${count.textContent}`;
    }
    scheduleRotation();
  }

  function updateRotationControl() {
    const staticDisplay = reducedMotion.matches;
    pause.querySelector('use').setAttribute('href', paused || staticDisplay ? '#icon-play' : '#icon-pause');
    pause.setAttribute('aria-disabled', String(staticDisplay));
    pause.setAttribute('aria-label', staticDisplay
      ? 'Rotação pausada pela preferência de movimento reduzido'
      : paused ? 'Retomar destaques' : 'Pausar destaques');
    scheduleRotation();
  }

  pause.addEventListener('click', () => {
    if (reducedMotion.matches) return;
    paused = !paused;
    updateRotationControl();
  });
  next.addEventListener('click', () => advance(true));
  reducedMotion.addEventListener('change', updateRotationControl);
  document.addEventListener('visibilitychange', scheduleRotation);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.3;
    scheduleRotation();
  }, { threshold: 0.3 }).observe(feature);
  updateRotationControl();
  deckControls.hidden = false;

  const groups = [...pages.querySelectorAll('.vi-partners')];
  const pageControls = pages.parentElement.querySelector('.vi-pages-controls');
  const previousPage = pageControls.querySelector('[data-partners-prev]');
  const nextPage = pageControls.querySelector('[data-partners-next]');
  const pageCount = pageControls.querySelector('.vi-page-count');
  let visiblePage = 0;
  let requestedPage = 0;
  let scrollTimer;

  function syncPages() {
    visiblePage = Math.round(pages.scrollLeft / pages.clientWidth);
    requestedPage = visiblePage;
    pageCount.textContent = `${visiblePage + 1} / ${groups.length}`;
    previousPage.setAttribute('aria-disabled', String(visiblePage === 0));
    nextPage.setAttribute('aria-disabled', String(visiblePage === groups.length - 1));
    groups.forEach((group, index) => group.toggleAttribute('inert', index !== visiblePage));
  }

  function goToPage(direction) {
    const target = requestedPage + direction;
    if (target < 0 || target >= groups.length) return;
    requestedPage = target;
    pages.scrollTo({
      left: pages.clientWidth * target,
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
  }

  previousPage.addEventListener('click', () => goToPage(-1));
  nextPage.addEventListener('click', () => goToPage(1));
  pages.addEventListener('scroll', () => {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(syncPages, 100);
  }, { passive: true });
  pages.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    goToPage(event.key === 'ArrowRight' ? 1 : -1);
  });
  syncPages();
  pageControls.hidden = false;
})();
