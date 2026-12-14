(() => {
  const header = document.querySelector('.institutional');
  const nav = header.querySelector('.global-nav');
  const viewport = header.querySelector('.global-viewport');
  const toggle = header.querySelector('.institution-toggle');
  const scrollHint = nav.querySelector('.nav-scroll-hint');
  const groups = [...nav.querySelectorAll('.global-group')];
  const summaries = groups.map(group => group.querySelector('summary'));
  const panels = groups.map(group => group.querySelector('.global-panel'));
  const categories = [...nav.querySelectorAll('summary, .global-single')];
  const desktop = matchMedia('(min-width: 1360px)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let active = -1;
  let mobileOpen = false;
  let timer = 0;
  let departing;

  const backdrop = document.createElement('div');
  backdrop.className = 'menu-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  header.after(backdrop);

  function cancelTimer() {
    clearTimeout(timer);
  }

  function layer(open) {
    root.classList.toggle('institution-menu-open', open);
  }

  function measure() {
    root.style.setProperty('--header', `${header.offsetHeight}px`);
    if (desktop.matches && active >= 0) {
      viewport.style.setProperty('--drop-height', `${panels[active].offsetHeight}px`);
    }
  }

  function updateScrollHint() {
    const overflows = mobileOpen && nav.scrollHeight - scrollHint.offsetHeight > nav.clientHeight + 1;
    nav.classList.toggle('has-scroll', overflows);
  }

  function switchPanel(index) {
    if (active === index) return;
    cancelTimer();

    const previous = active;
    const oldPanel = panels[previous];
    const direction = index > previous ? 1 : -1;
    departing?.remove();
    if (oldPanel) {
      if (!reduce.matches && oldPanel.animate) {
        const current = getComputedStyle(oldPanel);
        const position = current.transform === 'none' ? 'translateX(0px)' : current.transform;
        const opacity = Number(current.opacity);
        const copy = oldPanel.cloneNode(true);
        copy.removeAttribute('id');
        copy.inert = true;
        copy.setAttribute('aria-hidden', 'true');
        viewport.append(copy);
        departing = copy;
        copy.animate([
          { opacity, transform: position },
          { opacity: 0, transform: `${position} translateX(${direction * -12}px)` }
        ], { duration: 260, easing: 'ease-out', fill: 'forwards' })
          .finished.then(() => copy.remove(), () => copy.remove());
      }
      oldPanel.getAnimations?.().forEach(animation => animation.cancel());
      oldPanel.hidden = true;
      oldPanel.inert = true;
      groups[previous].open = false;
      summaries[previous].setAttribute('aria-expanded', 'false');
    }

    active = index;
    const next = panels[index];
    header.dataset.dropdown = next ? 'open' : 'closed';
    layer(Boolean(next));
    if (!next) {
      viewport.style.setProperty('--drop-height', '0px');
      return;
    }

    next.hidden = false;
    next.inert = false;
    groups[index].open = true;
    summaries[index].setAttribute('aria-expanded', 'true');
    measure();
    if (!reduce.matches && next.animate) {
      next.animate([
        { opacity: previous < 0 ? .25 : 0, transform: previous < 0 ? 'translateY(-9px)' : `translateX(${direction * 15}px)` },
        { opacity: 1, transform: 'translate(0,0)' }
      ], { duration: 410, easing: 'cubic-bezier(.22,.75,.24,1)' });
    }
  }

  function setMobile(open) {
    mobileOpen = open;
    header.dataset.mobile = open ? 'open' : 'closed';
    nav.inert = !desktop.matches && !open;
    toggle.setAttribute('aria-expanded', String(open));
    layer(open);
    updateScrollHint();
  }

  function enterPanel(index) {
    switchPanel(index);
    panels[index].querySelector('a').focus({ preventScroll: true });
  }

  function configure() {
    cancelTimer();
    switchPanel(-1);
    departing?.remove();
    setMobile(false);
    for (let i = 0; i < groups.length; i++) {
      const panel = panels[i];
      groups[i].open = false;
      panel.hidden = desktop.matches;
      panel.inert = desktop.matches;
      if (desktop.matches) {
        viewport.append(panel);
        summaries[i].setAttribute('aria-expanded', 'false');
      } else {
        groups[i].append(panel);
        summaries[i].removeAttribute('aria-expanded');
      }
    }
    measure();
  }

  summaries.forEach((summary, index) => {
    summary.setAttribute('aria-controls', panels[index].id);
    summary.addEventListener('pointerenter', event => {
      if (!desktop.matches || !hover.matches || event.pointerType === 'touch') return;
      if (panels[active]?.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return;
      cancelTimer();
      timer = setTimeout(() => switchPanel(index), active < 0 ? 90 : 55);
    });
    summary.addEventListener('click', event => {
      if (!desktop.matches) return;
      event.preventDefault();
      if (event.detail === 0) enterPanel(index);
      else switchPanel(active === index ? -1 : index);
    });
    summary.addEventListener('keydown', event => {
      if (!desktop.matches) return;
      const forwardTab = event.key === 'Tab' && !event.shiftKey && active === index;
      if (event.key !== 'ArrowDown' && event.key !== 'Enter' && event.key !== ' ' && !forwardTab) return;
      event.preventDefault();
      enterPanel(index);
    });
    panels[index].addEventListener('keydown', event => {
      if (!desktop.matches || event.key !== 'Tab') return;
      const links = [...panels[index].querySelectorAll('a')];
      if (event.shiftKey && event.target === links[0]) {
        event.preventDefault();
        summary.focus();
      } else if (!event.shiftKey && event.target === links.at(-1)) {
        event.preventDefault();
        switchPanel(-1);
        const next = categories[categories.indexOf(summary) + 1] ?? header.querySelector('.institution-apply');
        next.focus();
      }
    });
  });
  nav.querySelector('.global-single').addEventListener('pointerenter', () => {
    if (!desktop.matches || !hover.matches || active < 0) return;
    if (panels[active].contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return;
    cancelTimer();
    timer = setTimeout(() => switchPanel(-1), 105);
  });

  header.addEventListener('pointerenter', cancelTimer);
  header.addEventListener('pointerleave', () => {
    if (!desktop.matches || !hover.matches || active < 0) return;
    cancelTimer();
    timer = setTimeout(() => {
      if (!panels[active]?.contains(document.activeElement)) switchPanel(-1);
    }, 195);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && header.contains(event.relatedTarget)) return;
    if (mobileOpen) setMobile(false);
    if (desktop.matches && active >= 0 && !header.matches(':hover')) switchPanel(-1);
  });
  toggle.addEventListener('click', () => setMobile(!mobileOpen));
  document.addEventListener('pointerdown', event => {
    if (header.contains(event.target)) return;
    if (mobileOpen) setMobile(false);
    if (active >= 0) switchPanel(-1);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (mobileOpen) {
      const group = document.activeElement?.closest('.global-group[open]');
      if (group) {
        group.open = false;
        group.querySelector('summary').focus();
        return;
      }
      setMobile(false);
      toggle.focus();
    } else if (active >= 0) {
      const summary = summaries[active];
      switchPanel(-1);
      summary.focus();
    }
  });

  desktop.addEventListener('change', configure);
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) {
    const menuResize = new ResizeObserver(updateScrollHint);
    menuResize.observe(nav);
    groups.forEach(group => menuResize.observe(group));
  }
  document.fonts?.ready.then(measure);
  header.classList.add('institutional-ready');
  configure();
})();
