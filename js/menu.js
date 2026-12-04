/* ==========================================================================
   Header navigation
   Desktop: a frosted-glass curtain drops from the top of the page, covering
   the header bar; its height flows continuously from one menu to the next,
   content slides in from the side you moved to, a yellow bar glides under
   the active item and the other items fade back.
   Mobile: the hamburger opens a drawer with the same panels inline.
   ========================================================================== */
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const list = header.querySelector('.site-nav__list');
  const toggles = [...header.querySelectorAll('[data-menu-toggle]')];
  const accessBtn = header.querySelector('.access-btn');
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  const panelOf = (btn) => document.getElementById(btn.getAttribute('aria-controls'));
  const unit = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 5 / 6;
  const OPEN_DELAY = 80;
  const CLOSE_DELAY = 240;
  const SWAP_MS = 520;

  // stagger index for the entrance cascade
  toggles.forEach((btn) => {
    panelOf(btn).querySelectorAll('.menu__intro, li, .menu__heading, .menu-promo, .menu-chip')
      .forEach((el, i) => el.style.setProperty('--i', i));
  });

  /* ------------------------------------------------------------------ */
  /* Desktop                                                             */
  /* ------------------------------------------------------------------ */
  let curtain, inner, scrim, bar;
  let desktop;
  let current = null;
  let openTimer = 0;
  let closeTimer = 0;
  const origins = new Map();

  function mountDesktop() {
    curtain = document.createElement('div');
    curtain.className = 'curtain';
    curtain.innerHTML = '<div class="curtain__inner"></div>';
    inner = curtain.firstChild;
    header.prepend(curtain);

    toggles.forEach((btn) => {
      const panel = panelOf(btn);
      origins.set(panel, { parent: panel.parentNode, next: panel.nextSibling });
      panel.inert = true;
      inner.append(panel);
    });

    scrim = document.createElement('div');
    scrim.className = 'nav-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    header.after(scrim);

    bar = document.createElement('span');
    bar.className = 'site-nav__bar';
    bar.setAttribute('aria-hidden', 'true');
    list.append(bar);

    curtain.addEventListener('keydown', onPanelKeydown);
  }

  function unmountDesktop() {
    close(true);
    origins.forEach(({ parent, next }, panel) => {
      panel.inert = false;
      panel.classList.remove('is-active', 'is-leaving', 'is-anim');
      parent.insertBefore(panel, next);
    });
    origins.clear();
    curtain?.remove();
    scrim?.remove();
    bar?.remove();
    curtain = inner = scrim = bar = null;
    header.classList.remove('is-menu-open');
  }

  function fit(panel) {
    const u = unit();
    const top = 150 * u;                       // content starts under the header bar
    curtain.style.setProperty('--top', `${top}px`);
    curtain.style.setProperty('--ch', `${top + panel.offsetHeight + 44 * u}px`);
  }

  function moveBar(btn) {
    const u = unit();
    bar.style.setProperty('--bx', `${btn.offsetLeft}px`);
    bar.style.setProperty('--bw', `${btn.offsetWidth - 20 * u}px`);   // underline the label, not the chevron
  }

  function open(btn, { focus = false } = {}) {
    cancelClose();
    clearTimeout(openTimer);
    const panel = panelOf(btn);
    if (current === btn) { if (focus) focusFirst(panel); return; }

    const u = unit();
    const shift = reduceMQ.matches ? 0 : 36 * u;
    const prev = current;

    if (prev) {
      const dir = Math.sign(toggles.indexOf(btn) - toggles.indexOf(prev));
      const out = panelOf(prev);
      out.style.setProperty('--to', `${-dir * shift}px`);
      out.classList.remove('is-active', 'is-anim');
      out.classList.add('is-leaving');
      out.inert = true;
      setTimeout(() => out.classList.remove('is-leaving'), SWAP_MS);
      prev.setAttribute('aria-expanded', 'false');
      panel.style.setProperty('--from', `${dir * shift}px`);
    } else {
      panel.style.setProperty('--from', '0px');
      inner.querySelectorAll('.menu.is-active').forEach((p) => p.classList.remove('is-active', 'is-anim'));
    }

    panel.classList.remove('is-leaving', 'is-anim');
    panel.inert = false;
    void panel.offsetWidth;                    // restart transitions + cascade
    panel.classList.add('is-active', 'is-anim');

    const inList = list.contains(btn);
    bar.classList.toggle('is-off', !inList);
    if (inList) {
      const jump = !prev || !list.contains(prev);   // appear in place, then glide
      if (jump) bar.classList.add('is-instant');
      moveBar(btn);
      if (jump) { void bar.offsetWidth; bar.classList.remove('is-instant'); }
    }
    fit(panel);
    header.classList.add('is-menu-open');

    btn.setAttribute('aria-expanded', 'true');
    current = btn;
    if (focus) focusFirst(panel);
  }

  function close(immediate = false) {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    if (!current) return;
    const btn = current;
    const panel = panelOf(btn);
    current = null;
    btn.setAttribute('aria-expanded', 'false');
    header.classList.remove('is-menu-open');
    panel.inert = true;
    const done = () => { if (current !== btn) panel.classList.remove('is-active', 'is-anim'); };
    immediate ? done() : setTimeout(done, SWAP_MS);
  }

  function scheduleOpen(btn) {
    clearTimeout(openTimer);
    if (current) { open(btn); return; }       // already open: flow straight to the next menu
    openTimer = setTimeout(() => open(btn), OPEN_DELAY);
  }
  function scheduleClose() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => close(), CLOSE_DELAY);
  }
  function cancelClose() { clearTimeout(closeTimer); }

  /* keyboard inside a panel */
  const links = (panel) => [...panel.querySelectorAll('a')];
  function focusFirst(panel) { requestAnimationFrame(() => links(panel)[0]?.focus({ preventScroll: true })); }

  function onPanelKeydown(e) {
    if (!current) return;
    const items = links(panelOf(current));
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[n].focus();
    } else if (e.key === 'Tab' && e.shiftKey && i === 0) {
      e.preventDefault();
      current.focus();
    } else if (e.key === 'Tab' && !e.shiftKey && i === items.length - 1) {
      e.preventDefault();
      const next = toggles[toggles.indexOf(current) + 1];
      const from = current;
      close(true);
      (next || header.querySelector('.btn--enroll') || from).focus();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */
  toggles.forEach((btn) => {
    btn.addEventListener('pointerenter', (e) => {
      if (!desktop || e.pointerType !== 'mouse') return;
      cancelClose();
      scheduleOpen(btn);
    });
    btn.addEventListener('pointerleave', (e) => {
      if (!desktop || e.pointerType !== 'mouse') return;
      clearTimeout(openTimer);
    });

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (desktop) {
        const viaKeyboard = e.detail === 0;
        if (current === btn && !viaKeyboard) close();
        else open(btn, { focus: viaKeyboard });
        return;
      }
      // mobile: hamburger toggles the drawer, nav items expand inline
      if (btn === accessBtn) {
        const isOpen = !header.classList.contains('is-open');
        header.classList.toggle('is-open', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) toggles.forEach((b) => b.setAttribute('aria-expanded', 'false'));
        return;
      }
      btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
    });
  });

  // the curtain is part of the header, so leaving the header = leaving the menu
  header.addEventListener('pointerenter', (e) => { if (desktop && e.pointerType === 'mouse') cancelClose(); });
  header.addEventListener('pointerleave', (e) => {
    if (desktop && e.pointerType === 'mouse') { clearTimeout(openTimer); if (current) scheduleClose(); }
  });

  document.addEventListener('click', (e) => {
    if (header.contains(e.target)) return;
    if (desktop) close();
    else if (header.classList.contains('is-open')) {
      header.classList.remove('is-open');
      toggles.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (desktop && current) {
      const btn = current;
      close();
      btn.focus();
    } else if (header.classList.contains('is-open')) {
      header.classList.remove('is-open');
      toggles.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      accessBtn.focus();
    }
  });

  header.addEventListener('focusout', (e) => {
    if (desktop && current && !header.contains(e.relatedTarget)) close();
  });

  function syncLayout() {
    const nextDesktop = getComputedStyle(header).getPropertyValue('--drawer').trim() !== '1';
    if (desktop === nextDesktop) {
      if (desktop && current) {
        fit(panelOf(current));
        if (list.contains(current)) moveBar(current);
      }
      return;
    }

    desktop = nextDesktop;
    header.classList.remove('is-open');
    toggles.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (desktop) mountDesktop(); else unmountDesktop();
  }
  window.addEventListener('resize', syncLayout);
  syncLayout();
})();
