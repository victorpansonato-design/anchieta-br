(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const footer = document.querySelector('.footer');
  const motion = document.querySelector('#motion');
  const reel = document.querySelector('.film');
  const video = document.querySelector('.film-video');
  const darkStart = document.querySelector('.statement');
  const darkEnd = document.querySelector('.cinema');
  let reelVisible = false;
  let motionPaused = false;

  root.classList.add('has-js');

  function syncPlayback() {
    if (reelVisible && !reduced.matches && !motionPaused && !document.hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  motion.addEventListener('click', () => {
    motionPaused = !motionPaused;
    root.classList.toggle('motion-paused', motionPaused);
    motion.setAttribute('aria-pressed', String(motionPaused));
    motion.title = motionPaused ? 'Retomar movimento' : 'Pausar movimento';
    syncPlayback();
  });
  reduced.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);

  if ('IntersectionObserver' in window) {
    const entrance = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('entered');
        entrance.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 55px' });
    document.querySelectorAll('[data-reveal]').forEach(element => entrance.observe(element));

    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === video) {
          reelVisible = entry.isIntersecting;
          syncPlayback();
        } else {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        }
      }
    }, { threshold: .11 });
    [hero, footer, video].forEach(element => visibility.observe(element));
  }

  const pictures = [...document.querySelectorAll('.chapter-image')];
  let frame = 0;

  function paintScroll() {
    frame = 0;
    const height = window.innerHeight;
    const film = reel.getBoundingClientRect();
    const distance = Math.abs((film.top + film.height / 2) / height - .5);
    const radius = reduced.matches || motionPaused ? 18 : Math.min(160, 12 + distance * distance * 140);
    reel.style.setProperty('--film-radius', `${radius}px`);

    const dark = darkStart.getBoundingClientRect().top < 55 && darkEnd.getBoundingClientRect().bottom > 55;
    root.classList.toggle('on-dark', dark || footer.getBoundingClientRect().top < 55);
    root.classList.toggle('scrolled', window.scrollY > 100);

    for (const picture of pictures) {
      const box = picture.getBoundingClientRect();
      if (box.top >= height || box.bottom <= 0) continue;
      const progress = (height - box.top) / (height + box.height);
      const offset = reduced.matches || motionPaused ? 0 : (progress - .5) * Math.min(22, box.height * .035);
      picture.style.setProperty('--photo-y', `${offset}px`);
    }
  }

  function requestPaint() {
    if (!frame) frame = requestAnimationFrame(paintScroll);
  }

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint);
  reduced.addEventListener('change', requestPaint);
  motion.addEventListener('click', requestPaint);
  requestPaint();

  const menu = document.querySelector('#menu');
  const openMenu = document.querySelector('.menu-launch');
  const film = document.querySelector('#film-dialog');
  const videoLink = document.querySelector('[data-film]');
  const videoSlot = film.querySelector('.video-slot');

  function dismiss(dialog, afterClose) {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;

    const finish = () => {
      dialog.classList.remove('is-closing');
      dialog.close();
      afterClose?.();
    };

    if (reduced.matches || !dialog.animate) {
      finish();
    } else {
      dialog.classList.add('is-closing');
      const fade = dialog.getAnimations().find(animation => animation.animationName === 'modal-out');
      if (fade) fade.finished.then(finish, finish);
      else finish();
    }
  }

  [menu, film].forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dismiss(dialog));
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss(dialog);
    });
  });

  openMenu.addEventListener('click', () => {
    menu.showModal();
    openMenu.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', () => openMenu.setAttribute('aria-expanded', 'false'));
  menu.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const target = document.querySelector(link.hash);
      dismiss(menu, () => {
        history.pushState(null, '', link.hash);
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
      });
    });
  });

  videoLink.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const iframe = document.createElement('iframe');
    iframe.title = 'Bacharelado em Direito, vídeo oficial do UniAnchieta';
    iframe.src = 'https://www.youtube-nocookie.com/embed/ZR927P5-NxA?autoplay=1&rel=0';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    videoSlot.replaceChildren(iframe);
    film.showModal();
    video.pause();
  });
  film.addEventListener('close', () => {
    videoSlot.replaceChildren();
    syncPlayback();
  });
  film.addEventListener('click', event => {
    if (event.target !== film) return;
    const box = film.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismiss(film);
  });

  const formats = document.querySelector('#matriz');
  const catalog = document.querySelector('#disciplinas');
  const caption = document.querySelector('#matriz-contexto');
  const phaseOverview = [...catalog.children];
  let intensivePromise;

  function periodRow(period, courses, open) {
    const details = document.createElement('details');
    details.className = 'disclosure';
    details.name = 'modulos';
    details.open = open;
    const label = document.createElement('summary');
    label.textContent = period === '0' ? 'Estágio, TCC e optativas' : `Módulo ${period}`;
    const list = document.createElement('ul');
    for (const course of courses) {
      const item = document.createElement('li');
      item.textContent = course;
      item.classList.toggle('essential', /^(Estágio|Trabalho de Curso|Prática Jurídica)/i.test(course));
      list.append(item);
    }
    details.append(label, list);
    return details;
  }

  formats.addEventListener('change', async () => {
    if (formats.value !== 'intensivo') {
      caption.textContent = 'Disciplinas em destaque nas fases do curso';
      catalog.replaceChildren(...phaseOverview);
      return;
    }

    caption.textContent = 'Carregando a matriz intensiva…';
    try {
      intensivePromise ??= fetch('curriculo-intensivo.json').then(response => {
        if (!response.ok) throw new Error('Matriz indisponível');
        return response.json();
      });
      const units = await intensivePromise;
      if (formats.value !== 'intensivo') return;
      caption.textContent = 'Matriz 2024-21 · confira a versão da sua turma com o atendimento';
      catalog.replaceChildren(...units.map(([period, courses], index) => periodRow(period, courses, index === 0)));
    } catch {
      intensivePromise = null;
      if (formats.value !== 'intensivo') return;
      caption.textContent = 'Consulte a matriz intensiva pelo link da página oficial. As fases gerais do curso estão abaixo.';
      catalog.replaceChildren(...phaseOverview);
    }
  });
})();
