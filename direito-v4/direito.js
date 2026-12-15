(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.institutional');
  const navLinks = [...document.querySelectorAll('.course-index a')];
  const navSections = navLinks.map(link => document.querySelector(link.hash));
  const hero = document.querySelector('.hero');
  let currentSection = -1;
  let frame = 0;

  root.classList.add('enhanced');

  const clamp = value => Math.max(0, Math.min(1, value));

  function paintScroll() {
    frame = 0;
    const viewport = innerHeight;
    const marker = header.offsetHeight + 34;
    const sectionIndex = navSections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
    root.classList.toggle('document-end', root.scrollHeight - viewport - scrollY <= 24);
    hero.style.setProperty('--hero-travel', reducedMotion.matches ? 0 : clamp(scrollY / hero.offsetHeight));

    if (sectionIndex !== currentSection) {
      navLinks[currentSection]?.removeAttribute('aria-current');
      navLinks[sectionIndex]?.setAttribute('aria-current', 'location');
      currentSection = sectionIndex;
    }
    updateFilmVisibility(viewport);
  }

  function schedulePaint() {
    if (!frame) frame = requestAnimationFrame(paintScroll);
  }

  window.addEventListener('scroll', schedulePaint, { passive: true });
  window.addEventListener('resize', schedulePaint);
  reducedMotion.addEventListener('change', schedulePaint);
  schedulePaint();

  const scrollLinked = CSS.supports('animation-timeline: view()') &&
    CSS.supports('animation-range: cover 0% cover 25%');
  if (!scrollLinked && 'IntersectionObserver' in window) {
    const entrances = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.target.matches('.formats')) {
          for (const card of entry.target.children) card.classList.add('motion-ready');
        } else {
          entry.target.classList.add('motion-ready');
        }
        entrances.unobserve(entry.target);
      }
    });
    document.querySelectorAll('[data-motion], .formats').forEach(element => {
      if (!element.parentElement.matches('.formats')) entrances.observe(element);
    });
  }

  const cover = hero.querySelector('.hero-gallery');
  const slides = [...cover.querySelectorAll('.hero-slide')];
  const coverTrigger = cover.querySelector('.hero-photo-trigger');
  const coverStatus = cover.querySelector('[data-hero-status]');
  let slideIndex = 0;
  let changingSlide = false;
  let coverPress;
  let ignoreCoverClick = false;
  let coverVisible = false;
  let coverPreviewPending = true;
  let coverPreviewTimer;
  const COVER_DELAY = 4500;

  function canPreviewCover() {
    return coverPreviewPending && coverVisible && !document.hidden && !reducedMotion.matches;
  }

  function scheduleCoverPreview() {
    clearTimeout(coverPreviewTimer);
    if (canPreviewCover()) coverPreviewTimer = setTimeout(() => changeCoverPhoto(1, true), root.classList.contains('intro-on') && !root.classList.contains('intro-done') ? 5600 : COVER_DELAY);
  }

  function stopCoverPreview() {
    coverPreviewPending = false;
    clearTimeout(coverPreviewTimer);
  }

  // As fotos seguintes do hero só baixam depois do load, sem disputar banda com a primeira.
  function loadSlide(image) {
    if (!image.dataset.srcset) return;
    image.srcset = image.dataset.srcset;
    image.src = image.dataset.src;
    delete image.dataset.srcset;
  }
  if (document.readyState === 'complete') slides.forEach(loadSlide);
  else addEventListener('load', () => slides.forEach(loadSlide), { once: true });

  // Rotação contínua das fotos do hero: troca sozinha a cada ~4,5 s e recomeça a contagem
  // quando a pessoa troca a foto na mão. Para de vez só com o foco do teclado na foto.
  async function changeCoverPhoto(direction, automatic = false) {
    if (!automatic) clearTimeout(coverPreviewTimer);
    if (changingSlide) return;
    changingSlide = !automatic;
    const nextIndex = (slideIndex + direction + slides.length) % slides.length;
    const image = slides[nextIndex];
    loadSlide(image);
    try {
      await image.decode();
      if (automatic && !canPreviewCover()) return;
      clearTimeout(coverPreviewTimer);
      const outgoing = slides[slideIndex];
      outgoing.classList.remove('is-current');
      outgoing.setAttribute('aria-hidden', 'true');
      image.classList.add('is-current');
      image.removeAttribute('aria-hidden');
      slideIndex = nextIndex;
      if (!automatic) coverStatus.textContent = `Foto ${slideIndex + 1} de ${slides.length}. ${image.alt}.`;
    } catch {
      if (!automatic) coverStatus.textContent = 'Esta foto está indisponível no momento.';
    } finally {
      if (!automatic) changingSlide = false;
      scheduleCoverPreview();
    }
  }

  coverTrigger.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    clearTimeout(coverPreviewTimer);
    ignoreCoverClick = false;
    coverPress = { id: event.pointerId, x: event.clientX, y: event.clientY };
    coverTrigger.setPointerCapture(event.pointerId);
  });
  coverTrigger.addEventListener('pointerup', event => {
    if (event.pointerId !== coverPress?.id) return;
    const deltaX = event.clientX - coverPress.x;
    const deltaY = event.clientY - coverPress.y;
    const horizontal = Math.abs(deltaX);
    const vertical = Math.abs(deltaY);
    coverPress = undefined;
    ignoreCoverClick = Math.max(horizontal, vertical) >= 10;
    if (horizontal >= 38 && horizontal > vertical * 1.25) changeCoverPhoto(deltaX < 0 ? 1 : -1);
  });
  coverTrigger.addEventListener('lostpointercapture', event => {
    if (event.pointerId === coverPress?.id) coverPress = undefined;
  });
  coverTrigger.addEventListener('click', event => {
    if (event.detail === 0 || !ignoreCoverClick) changeCoverPhoto(1);
  });
  coverTrigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    changeCoverPhoto(event.key === 'ArrowRight' ? 1 : -1);
  });
  coverTrigger.addEventListener('focus', () => {
    if (coverTrigger.matches(':focus-visible')) stopCoverPreview();
  });
  coverTrigger.hidden = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      coverVisible = entry.intersectionRatio >= .35;
      scheduleCoverPreview();
    }, { threshold: .35 }).observe(cover);
  }
  document.addEventListener('visibilitychange', scheduleCoverPreview);
  reducedMotion.addEventListener('change', scheduleCoverPreview);

  const gallery = document.querySelector('.campus-gallery');
  const track = gallery.querySelector('.campus-track');
  const cards = [...track.querySelectorAll('.campus-card')];
  const galleryControls = gallery.querySelector('.campus-controls');
  const galleryStatus = gallery.querySelector('.campus-position');
  const galleryPrev = gallery.querySelector('[data-campus-prev]');
  const galleryNext = gallery.querySelector('[data-campus-next]');
  const AUTOPLAY_DELAY = 2900;
  let galleryFrame = 0;

  // Carrossel em loop: uma cópia das fotos (escondida dos leitores de tela) segue as originais.
  // Quando a trilha chega à cópia da primeira foto, salta de volta à original sem movimento visível.
  const clones = cards.map(card => {
    const copy = card.cloneNode(true);
    copy.classList.add('campus-clone');
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.querySelector('img')?.setAttribute('alt', '');
    track.append(copy);
    return copy;
  });
  const galleryCards = [...cards, ...clones];

  function cardStops(track, cards) {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const origin = cards[0].offsetLeft;
    return [...new Set(cards.map(card => Math.min(max, card.offsetLeft - origin)))];
  }

  function loopWidth() {
    return clones[0].offsetLeft - cards[0].offsetLeft;
  }

  function jumpTo(left) {
    track.scrollTo({ left, behavior: 'instant' });
  }

  function wrapGallery() {
    const width = loopWidth();
    if (width > 0 && track.scrollLeft >= width - 2) jumpTo(track.scrollLeft - width);
  }

  function paintGallery() {
    galleryFrame = 0;
    const offset = track.scrollLeft;
    const origin = cards[0].offsetLeft;
    const visible = [];
    galleryCards.forEach((card, index) => {
      const start = card.offsetLeft - origin;
      const overlap = Math.min(offset + track.clientWidth, start + card.offsetWidth) - Math.max(offset, start);
      const readable = overlap >= card.offsetWidth * .56;
      card.classList.toggle('caption-visible', readable);
      const number = index % cards.length + 1;
      if (readable && !visible.includes(number)) visible.push(number);
    });
    const first = visible[0];
    const last = visible.at(-1);
    if (first) {
      const range = first === last ? `Foto ${first}` : last > first ? `Fotos ${first}–${last}` : `Fotos ${visible.join(' e ')}`;
      const label = `${range} de ${cards.length}`;
      if (label !== galleryStatus.textContent) galleryStatus.textContent = label;
    }
    gallery.style.setProperty('--gallery-progress', Math.min(1, ((first ?? 1) - 1 + Math.max(1, visible.length)) / cards.length));
  }

  function scheduleGallery() {
    if (!galleryFrame) galleryFrame = requestAnimationFrame(paintGallery);
  }

  function moveTrack(track, cards, direction) {
    const stops = cardStops(track, cards);
    const target = direction > 0
      ? stops.find(stop => stop > track.scrollLeft + 3)
      : stops.findLast(stop => stop < track.scrollLeft - 3);
    if (target === undefined) return;
    track.scrollTo({ left: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  function moveGallery(direction) {
    const width = loopWidth();
    if (direction < 0 && track.scrollLeft < 3) jumpTo(track.scrollLeft + width);
    if (direction > 0 && track.scrollLeft >= width - 3) jumpTo(track.scrollLeft - width);
    moveTrack(track, galleryCards, direction);
  }

  // Arrastar com o mouse (no toque, a rolagem nativa do navegador já faz isso).
  let drag = null;
  track.addEventListener('dragstart', event => event.preventDefault());
  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, moved: false, lastX: event.clientX, lastT: event.timeStamp, speed: 0 };
    stopAutoplay();
  });
  track.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 5) return;
      drag.moved = true;
      track.setPointerCapture(drag.id);
      gallery.classList.add('is-dragging', 'is-free');
    }
    const dt = event.timeStamp - drag.lastT;
    if (dt > 0) drag.speed = drag.speed * .4 + ((event.clientX - drag.lastX) / dt) * .6;
    drag.lastX = event.clientX;
    drag.lastT = event.timeStamp;
    const width = loopWidth();
    let left = drag.left - dx;
    if (left < 0) { drag.left += width; left += width; }
    else if (left >= width) { drag.left -= width; left -= width; }
    jumpTo(left);
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, speed } = drag;
    const dx = event.clientX - drag.x;
    drag = null;
    gallery.classList.remove('is-dragging');
    if (!moved) return scheduleAutoplay();
    const stops = cardStops(track, galleryCards);
    const current = track.scrollLeft;
    const flick = Math.abs(speed) > .35 || Math.abs(dx) > cards[0].offsetWidth * .18;
    const direction = Math.sign(speed) || Math.sign(dx);
    let target = flick
      ? direction < 0
        ? stops.find(stop => stop > current + 3)
        : stops.findLast(stop => stop < current - 3)
      : undefined;
    if (target === undefined) target = stops.reduce((best, stop) => Math.abs(stop - current) < Math.abs(best - current) ? stop : best, stops[0]);
    track.scrollTo({ left: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    settleSoon();
  }
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('lostpointercapture', endDrag);

  // Quando a rolagem para: volta o encaixe, fecha o loop e marca a próxima troca automática.
  let settleTimer = 0;
  function settleGallery() {
    settleTimer = 0;
    if (drag) return;
    gallery.classList.remove('is-free');
    wrapGallery();
    scheduleAutoplay();
  }
  function settleSoon() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settleGallery, 160);
  }

  // Troca sozinha a cada ~3,5 s enquanto está na tela; pausa com o mouse em cima, com foco
  // do teclado, durante um toque, com a aba escondida ou com "reduzir movimento" ligado.
  let autoplayTimer = 0;
  let galleryInView = false;
  let galleryHovered = false;
  let galleryTouched = false;
  function canAutoplay() {
    const active = document.activeElement;
    const keyboardFocus = gallery.contains(active) && active.matches(':focus-visible');
    return galleryInView && !galleryHovered && !galleryTouched && !keyboardFocus && !drag && !document.hidden && !reducedMotion.matches;
  }
  function stopAutoplay() {
    clearTimeout(autoplayTimer);
    autoplayTimer = 0;
  }
  function scheduleAutoplay() {
    stopAutoplay();
    if (!canAutoplay()) return;
    autoplayTimer = setTimeout(() => {
      autoplayTimer = 0;
      if (canAutoplay()) moveGallery(1);
    }, AUTOPLAY_DELAY);
  }
  new IntersectionObserver(([entry]) => {
    galleryInView = entry.isIntersecting;
    scheduleAutoplay();
  }, { threshold: .35 }).observe(track);
  gallery.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    galleryHovered = true;
    stopAutoplay();
  });
  gallery.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    galleryHovered = false;
    scheduleAutoplay();
  });
  track.addEventListener('touchstart', () => { galleryTouched = true; stopAutoplay(); }, { passive: true });
  const releaseTouch = () => { galleryTouched = false; scheduleAutoplay(); };
  track.addEventListener('touchend', releaseTouch, { passive: true });
  track.addEventListener('touchcancel', releaseTouch, { passive: true });
  gallery.addEventListener('focusin', scheduleAutoplay);
  gallery.addEventListener('focusout', () => setTimeout(scheduleAutoplay));
  document.addEventListener('visibilitychange', scheduleAutoplay);
  reducedMotion.addEventListener('change', scheduleAutoplay);

  galleryControls.hidden = false;
  galleryPrev.setAttribute('aria-disabled', 'false');
  galleryNext.setAttribute('aria-disabled', 'false');
  galleryPrev.addEventListener('click', () => moveGallery(-1));
  galleryNext.addEventListener('click', () => moveGallery(1));
  track.addEventListener('scroll', () => {
    scheduleGallery();
    settleSoon();
  }, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
  });
  window.addEventListener('resize', scheduleGallery);
  scheduleGallery();

  const reels = document.querySelector('.reel-track');
  const reelItems = [...reels.children];
  const reelControls = document.querySelector('.stories-controls');
  const previousReel = reelControls.querySelector('[data-reel-prev]');
  const nextReel = reelControls.querySelector('[data-reel-next]');
  function updateReelControls() {
    const end = reels.scrollWidth - reels.clientWidth;
    reelControls.hidden = end < 2;
    previousReel.setAttribute('aria-disabled', String(reels.scrollLeft <= 2));
    nextReel.setAttribute('aria-disabled', String(reels.scrollLeft >= end - 2));
  }
  previousReel.addEventListener('click', () => moveTrack(reels, reelItems, -1));
  nextReel.addEventListener('click', () => moveTrack(reels, reelItems, 1));
  reels.addEventListener('scroll', updateReelControls, { passive: true });
  window.addEventListener('resize', updateReelControls);
  updateReelControls();

  const reelDialog = document.querySelector('.reel-dialog');
  const reelScreen = reelDialog.querySelector('.reel-screen');
  if (typeof reelDialog.showModal === 'function') {
    reels.addEventListener('click', event => {
      const link = event.target.closest('.reel-card');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.querySelector('strong').textContent;
      const frame = document.createElement('iframe');
      frame.title = title + ' — Instagram';
      frame.src = link.dataset.embed;
      frame.allow = 'fullscreen; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      reelDialog.querySelector('h2').textContent = title;
      reelDialog.querySelector('[data-original]').href = link.href;
      reelScreen.replaceChildren(frame);
      reelDialog.showModal();
    });
    reelDialog.addEventListener('close', () => reelScreen.replaceChildren());
  }

  const footerGroups = document.querySelectorAll('.footer-group');
  const collapsedFooter = matchMedia('(max-width: 660px)');
  function updateFooter() {
    footerGroups.forEach(group => {
      group.open = !collapsedFooter.matches;
      const heading = group.querySelector('summary');
      heading.setAttribute('aria-disabled', String(!collapsedFooter.matches));
      heading.tabIndex = collapsedFooter.matches ? 0 : -1;
    });
  }
  footerGroups.forEach(group => group.querySelector('summary').addEventListener('click', event => {
    if (!collapsedFooter.matches) event.preventDefault();
  }));
  collapsedFooter.addEventListener('change', updateFooter);
  updateFooter();

  const matrix = document.querySelector('#matriz');
  const matrixFormat = document.querySelector('#matriz-formato');
  const matrixPeriod = document.querySelector('#matriz-periodo');
  const matrixNote = document.querySelector('#matriz-contexto');
  const matrixSubjects = document.querySelector('#matriz-disciplinas');
  const matrixLink = document.querySelector('.curriculum-link');
  const phases = [
    ['Primeiros anos', ['Introdução ao Estudo do Direito', 'Direito Constitucional I', 'Teoria Geral do Direito', 'Direito Civil I', 'Ciência Política']],
    ['Fase intermediária', ['Direito Penal I', 'Direito do Trabalho I', 'Direito Administrativo I', 'Direito Processual Civil I', 'Direito Empresarial I']],
    ['Anos finais', ['Direito Internacional', 'Direito Ambiental', 'Direito Tributário', 'Prática Jurídica', 'Estágio Supervisionado']]
  ];
  let visibleMatrix = phases;
  let intensive;
  const previewNote = 'Veja uma seleção de disciplinas organizadas por etapa. Confirme a matriz vigente com o UniAnchieta.';

  function renderSubjects() {
    const entry = visibleMatrix[Number(matrixPeriod.value)];
    matrixSubjects.replaceChildren(...entry[1].map(subject => {
      const item = document.createElement('li');
      item.textContent = subject;
      return item;
    }));
  }

  function setMatrix(entries, note) {
    visibleMatrix = entries;
    matrixNote.textContent = note;
    matrixPeriod.replaceChildren(...entries.map(([label], index) => new Option(label, String(index))));
    renderSubjects();
  }

  matrixPeriod.addEventListener('change', renderSubjects);
  matrixFormat.addEventListener('change', async () => {
    if (matrixFormat.value !== 'intensivo') {
      setMatrix(phases, previewNote);
      return;
    }

    setMatrix([['Carregando…', []]], 'Carregando a matriz do Intensivo…');
    try {
      intensive ??= fetch('../direito/curriculo-intensivo.json').then(response => {
        if (!response.ok) throw new Error('Matriz indisponível');
        return response.json();
      });
      const rows = await intensive;
      if (matrixFormat.value !== 'intensivo') return;
      const entries = rows.map(([period, subjects]) => [
        period === '0' ? 'Estágio, TCC e optativas' : `Módulo ${period}`,
        subjects
      ]);
      setMatrix(entries, 'Matriz intensiva 2024-21 · confirme a versão da sua turma com o atendimento.');
    } catch {
      intensive = null;
      if (matrixFormat.value === 'intensivo') setMatrix([['Matriz intensiva', []]], 'A matriz intensiva está indisponível aqui. Acesse a página oficial do curso.');
    }
  });

  if (typeof matrix.showModal === 'function') {
    setMatrix(phases, previewNote);
    matrixLink.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      matrix.showModal();
    });
  }

  const filmFrame = document.querySelector('.film-frame');
  const posterPlay = document.querySelector('.poster-play');
  let initialized = false;
  let inView = false;
  let playingRequested = true;
  let pausedByPage = false;
  let player;
  let iframe;
  let readyTimer;
  let captionTrackCleared = false;

  function syncFilm() {
    if (!player) return;
    const visible = inView && !document.hidden;
    if (visible && playingRequested && !reducedMotion.matches) {
      player.playVideo();
    } else if (player.getPlayerState() === 1 || player.getPlayerState() === 3) {
      pausedByPage = true;
      player.pauseVideo();
    }
  }

  function showFallback() {
    clearTimeout(readyTimer);
    iframe?.remove();
    player = null;
    posterPlay.hidden = false;
    filmFrame.classList.remove('is-ready');
  }

  function useEmbeddedCaptions({ target }) {
    // This film already includes Portuguese subtitles in the image.
    if (captionTrackCleared) return;
    const options = target.getOptions?.('captions') ?? [];
    if (options.includes('track')) {
      captionTrackCleared = true;
      target.setOption('captions', 'track', {});
    }
  }

  function initFilm() {
    if (initialized) return;
    initialized = true;
    const id = 'ZR927P5-NxA';
    const params = new URLSearchParams({
      enablejsapi: '1',
      playsinline: '1',
      controls: '1',
      cc_load_policy: '0',
      cc_lang_pref: 'pt',
      hl: 'pt-BR',
      rel: '0',
      loop: '1',
      playlist: id,
      origin: location.origin
    });
    iframe = document.createElement('iframe');
    iframe.title = 'Filme oficial do Bacharelado em Direito do UniAnchieta';
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    iframe.tabIndex = -1;
    filmFrame.insertBefore(iframe, posterPlay);
    readyTimer = setTimeout(showFallback, 12000);

    function connectPlayer() {
      if (!iframe.isConnected) return;
      new YT.Player(iframe, {
        events: {
          onReady(event) {
            if (!iframe.isConnected) return;
            clearTimeout(readyTimer);
            player = event.target;
            player.mute();
            useEmbeddedCaptions(event);
            iframe.removeAttribute('tabindex');
            filmFrame.classList.add('is-ready');
            posterPlay.hidden = true;
            syncFilm();
          },
          onStateChange(event) {
            if (event.data === 1) {
              playingRequested = true;
              useEmbeddedCaptions(event);
            }
            if (event.data === 2 && !pausedByPage && inView && !document.hidden) playingRequested = false;
            if (event.data === 2) pausedByPage = false;
          },
          onApiChange: useEmbeddedCaptions,
          onError: showFallback
        }
      });
    }

    if (window.YT?.Player) {
      connectPlayer();
    } else {
      window.onYouTubeIframeAPIReady = connectPlayer;
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = showFallback;
      document.head.append(script);
    }
  }

  function updateFilmVisibility(viewport) {
    if (location.protocol === 'file:') return;
    const bounds = filmFrame.getBoundingClientRect();
    const visibleTop = header.offsetHeight;
    if (bounds.top <= viewport + 210 && bounds.bottom >= visibleTop - 210) initFilm();

    const visibleHeight = Math.min(viewport, bounds.bottom) - Math.max(visibleTop, bounds.top);
    const visible = visibleHeight > 0 && visibleHeight >= bounds.height * .36;
    if (inView === visible) return;
    inView = visible;
    syncFilm();
  }

  document.addEventListener('visibilitychange', syncFilm);
  reducedMotion.addEventListener('change', syncFilm);
})();
