/* Direito V4: cenas guiadas pela rolagem, painel interativo, contadores, faixa de carreiras e rolagem suave.
   Tudo usa transform, opacity e clip-path. Com movimento reduzido, nada disso roda e o CSS mostra o layout estático. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 768px)');
  const header = document.querySelector('.institutional');
  const motion = () => !reduced.matches;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const easeOut = t => 1 - (1 - t) ** 3;
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const headerHeight = () => (header ? header.offsetHeight : 72);
  const number = new Intl.NumberFormat('pt-BR');

  root.classList.toggle('v4-motion', motion());

  /* ---------- Rolagem suave ---------- */
  let lenis = null;
  function startLenis() {
    if (lenis || !motion() || typeof window.Lenis !== 'function') return;
    lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: { offset: -(headerHeight() + 15) },
      prevent: node => node.closest?.('dialog, .global-nav, [data-lenis-prevent]') != null,
    });
    // Diálogos abertos travam a página por baixo.
    const dialogs = document.querySelectorAll('dialog');
    const sync = () => ([...dialogs].some(d => d.open) ? lenis.stop() : lenis.start());
    dialogs.forEach(d => new MutationObserver(sync).observe(d, { attributes: true, attributeFilter: ['open'] }));
  }
  function stopLenis() {
    if (!lenis) return;
    lenis.destroy();
    lenis = null;
  }
  // Roda depois da rolagem que o próprio navegador faz ao focar um elemento.
  function scrollToY(getY) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const y = getY();
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    }));
  }

  /* ---------- Laço único de cenas ---------- */
  const scenes = [];
  let ticking = 0;
  function paint() {
    ticking = 0;
    const vh = innerHeight;
    for (const scene of scenes) {
      const rect = scene.el.getBoundingClientRect();
      if (rect.bottom < -vh * 0.25 || rect.top > vh * 1.25) continue;
      scene.update(rect, vh);
    }
  }
  const schedule = () => { if (!ticking) ticking = requestAnimationFrame(paint); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);

  // Progresso de uma seção alta com palco preso logo abaixo do cabeçalho.
  function stageTop(stage) {
    const top = parseFloat(getComputedStyle(stage).top);
    return Number.isFinite(top) ? top : headerHeight();
  }
  function pinnedProgress(rect, stage) {
    const distance = rect.height - stage.offsetHeight;
    return distance > 0 ? (stageTop(stage) - rect.top) / distance : 0;
  }
  // Posição da página em que uma cena presa chega ao progresso p.
  function pinnedScrollY(section, stage, p) {
    const rect = section.getBoundingClientRect();
    return scrollY + rect.top - stageTop(stage) + (rect.height - stage.offsetHeight) * p;
  }

  /* ---------- Cabeçalho que some ao descer e volta ao subir ----------
     No hero ele fica sempre visível. Também volta quando um menu está aberto ou o foco entra nele. */
  const hero = document.querySelector('.hero');
  let headerHidden = false;
  let lastScroll = scrollY;
  let travel = 0;
  function setHeaderOffset() {
    root.style.setProperty('--header-offset', headerHidden ? '0px' : `${headerHeight()}px`);
  }
  function setHeaderHidden(hide) {
    if (hide === headerHidden) return;
    headerHidden = hide;
    root.classList.toggle('header-hidden', hide);
    setHeaderOffset();
    // As cenas presas acompanham a subida do palco enquanto a transição de .5s acontece.
    const until = performance.now() + 600;
    const follow = () => { paint(); if (performance.now() < until) requestAnimationFrame(follow); };
    requestAnimationFrame(follow);
  }
  function updateHeader() {
    if (!header) return;
    const y = scrollY;
    const dy = y - lastScroll;
    lastScroll = y;
    const heroEnd = hero ? hero.getBoundingClientRect().bottom + y - headerHeight() : 0;
    const busy = header.dataset.dropdown === 'open' || header.dataset.mobile === 'open' || header.querySelector(':focus-visible') != null;
    if (y <= heroEnd || busy) { travel = 0; setHeaderHidden(false); return; }
    if (dy === 0) return;
    if (Math.sign(dy) !== Math.sign(travel)) travel = 0;
    travel += dy;
    if (travel > 28) setHeaderHidden(true);
    else if (travel < -14) setHeaderHidden(false);
  }
  setHeaderOffset();
  addEventListener('scroll', updateHeader, { passive: true });
  addEventListener('resize', setHeaderOffset);
  header?.addEventListener('focusin', () => { if (header.querySelector(':focus-visible')) setHeaderHidden(false); });

  /* ---------- Palavras que acendem ---------- */
  function splitWords(el) {
    const words = [];
    const walk = node => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const part of parts) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { frag.append(part); continue; }
            const w = document.createElement('span');
            w.className = 'word';
            w.textContent = part;
            frag.append(w);
            words.push(w);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      }
    };
    walk(el);
    return words;
  }
  function lightWords(words, t) {
    const n = words.length;
    words.forEach((w, i) => {
      const local = clamp(t * (n + 2) - i);
      w.style.opacity = (0.16 + 0.84 * local).toFixed(3);
      if (w.parentElement.tagName === 'EM') w.parentElement.style.setProperty('--mark', `${(clamp(local * 1.6 - 0.6) * 100).toFixed(1)}%`);
    });
  }

  /* ---------- Contadores ---------- */
  function countTo(el, to, duration = 1400, { prefix = '', suffix = '' } = {}) {
    const start = performance.now();
    const step = now => {
      const t = clamp((now - start) / duration);
      el.textContent = prefix + number.format(Math.round(to * easeOut(t))) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (motion() && 'IntersectionObserver' in window) {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach(el => {
      el.textContent = (el.dataset.prefix || '') + '0';
    });
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        countTo(el, Number(el.dataset.count), Number(el.dataset.count) > 100 ? 1600 : 900, { prefix: el.dataset.prefix || '' });
        io.unobserve(el);
      }
    }, { threshold: 0.6 });
    counters.forEach(el => io.observe(el));
  }

  /* ---------- Painel do aparelho ---------- */
  const device = document.querySelector('[data-device]');
  const devicePlay = device ? setupDevice(device) : () => {};

  function setupDevice(box) {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    const pill = box.querySelector('.device-tabs-pill');
    let current = 0;
    let runToken = 0;

    // Gráfico da formação: dez semestres, linha acumulada e a faixa do estágio.
    const chart = box.querySelector('.device-chart');
    const x0 = 24, x1 = 436, yBase = 220, yTop = 40;
    const pts = [[x0, yBase]];
    for (let i = 1; i <= 10; i++) pts.push([x0 + (x1 - x0) * i / 10, yBase - (yBase - yTop) * (i / 10) ** 1.18]);
    const d = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join('L');
    const line = chart.querySelector('.chart-line');
    const area = chart.querySelector('.chart-area');
    const dot = chart.querySelector('.chart-dot');
    const reveal = chart.querySelector('.chart-reveal');
    const ticks = chart.querySelector('.chart-ticks');
    line.setAttribute('d', d);
    area.setAttribute('d', `${d}L${x1},${yBase}L${x0},${yBase}Z`);
    ticks.innerHTML = pts.slice(1).map((p, i) => `<text x="${p[0].toFixed(1)}" y="244">${i + 1}º</text>`).join('');
    const length = line.getTotalLength();
    line.style.strokeDasharray = `${length} ${length}`;
    const hours = box.querySelector('[data-hours]');

    function drawChart(t) {
      const pt = line.getPointAtLength(length * t);
      line.style.strokeDashoffset = length * (1 - t);
      reveal.setAttribute('width', t >= 1 ? 460 : pt.x);
      dot.setAttribute('cx', pt.x);
      dot.setAttribute('cy', pt.y);
      dot.style.opacity = t > 0 ? 1 : 0;
      hours.textContent = number.format(Math.round(3820 * t));
    }

    function playFormacao(token) {
      const start = performance.now();
      const duration = 1900;
      const step = now => {
        if (token !== runToken) return;
        const t = easeInOut(clamp((now - start) / duration));
        drawChart(t);
        if (t < 1) requestAnimationFrame(step);
      };
      drawChart(0);
      requestAnimationFrame(step);
    }

    function playPratica(token) {
      const items = [...panels[1].querySelectorAll('.device-steps li')];
      const status = panels[1].querySelector('.step-status');
      const doneText = status.textContent;
      items.forEach(li => { li.className = 'is-waiting'; });
      status.textContent = status.dataset.pending;
      items.forEach((li, i) => {
        setTimeout(() => {
          if (token !== runToken) return;
          li.className = 'is-running';
          setTimeout(() => {
            if (token !== runToken) return;
            li.className = 'is-done';
            if (li.contains(status)) status.textContent = doneText;
          }, i === 2 ? 1100 : 520);
        }, 180 + i * 700 + (i > 2 ? 600 : 0));
      });
    }

    function playCarreira(token) {
      const list = panels[2].querySelector('.device-chips');
      const chips = [...list.children];
      list.classList.add('is-waiting');
      chips.forEach((chip, i) => { chip.style.transitionDelay = `${i * 60}ms`; });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (token === runToken) list.classList.remove('is-waiting');
      }));
    }

    const players = [playFormacao, playPratica, playCarreira];

    function finishAll() {
      // Estado final sem animação (movimento reduzido).
      drawChart(1);
      panels[1].querySelectorAll('.device-steps li').forEach(li => { li.className = ''; });
    }

    function movePill() {
      const tab = tabs[current];
      pill.style.width = `${tab.offsetWidth}px`;
      pill.style.translate = `${tab.offsetLeft}px 0`;
    }

    function select(index, { focus = false, play = true } = {}) {
      if (index === current && !play) return;
      const previous = panels[current];
      current = index;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
      });
      panels.forEach((panel, i) => { panel.hidden = i !== index; });
      movePill();
      if (focus) tabs[index].focus();
      runToken++;
      if (!motion()) { finishAll(); return; }
      if (previous !== panels[index]) {
        panels[index].animate(
          [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
          { duration: 480, easing: 'cubic-bezier(.22,.75,.26,1)' }
        );
      }
      if (play) players[index](runToken);
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', event => {
        const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
        if (!(event.key in keys)) return;
        event.preventDefault();
        let next = keys[event.key];
        next = next === -Infinity ? 0 : next === Infinity ? tabs.length - 1 : (current + next + tabs.length) % tabs.length;
        select(next, { focus: true });
      });
    });
    addEventListener('resize', movePill);
    document.fonts?.ready.then(movePill);
    movePill();
    if (motion()) drawChart(0); else finishAll();

    let played = false;
    return () => {
      if (played || !motion()) return;
      played = true;
      select(current);
    };
  }

  /* ---------- Cena da trajetória ---------- */
  const journey = document.querySelector('[data-journey]');
  if (journey) setupJourney(journey);

  function setupJourney(section) {
    const stage = section.querySelector('.journey-stage');
    const manifesto = section.querySelector('[data-words]');
    const card = section.querySelector('[data-journey-card]');
    const lead = section.querySelector('[data-journey-lead]');
    const side = section.querySelector('[data-journey-side]');
    const box = section.querySelector('[data-device]');
    const words = splitWords(manifesto);

    function clipInset(t, r, b, l, radius) {
      return `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${radius.toFixed(1)}px)`;
    }

    // Desenha a cena para um progresso p (0 a 1). W e H são as medidas do palco.
    function render(p, W, H, pinned) {
      // 1. Manifesto acende palavra por palavra e depois sai para cima.
      if (pinned) {
        lightWords(words, span(p, -0.04, 0.24));
        const out = easeInOut(span(p, 0.27, 0.38));
        manifesto.style.transform = `translateY(${(-H * 0.12 * out).toFixed(1)}px) scale(${mix(1, 0.94, out).toFixed(3)})`;
        manifesto.style.opacity = (1 - out).toFixed(3);
      }

      // 2. Um ponto branco sobe do fundo e cresce até virar o card.
      const rise = easeOut(span(p, 0.32, 0.47));
      const grow = easeInOut(span(p, 0.47, 0.68));
      const full = easeInOut(span(p, 0.9, 1));
      const s = Math.min(W, H) * 0.16 * rise;
      const cy = H / 2 + mix(H * 0.62, 0, rise);
      const circle = { t: cy - s / 2, b: H - cy - s / 2, l: (W - s) / 2, r: (W - s) / 2, radius: s / 2 };
      const padX = pinned ? Math.max(12, W * 0.025) : 0;
      const padY = pinned ? H * 0.03 : 0;
      const radiusEnd = pinned ? 18 : 22;
      const box1 = { t: padY * (1 - full), b: padY * (1 - full), l: padX * (1 - full), r: padX * (1 - full), radius: radiusEnd * (1 - full) };
      card.style.clipPath = clipInset(
        mix(circle.t, box1.t, grow), mix(circle.r, box1.r, grow),
        mix(circle.b, box1.b, grow), mix(circle.l, box1.l, grow),
        mix(circle.radius, box1.radius, grow)
      );

      // 3. O painel sobe de dentro do card; os textos entram pelas laterais.
      const lift = easeOut(span(p, 0.49, 0.74));
      box.style.transform = `translateY(${mix(70, 0, lift).toFixed(2)}%) scale(${mix(0.74, 1, lift).toFixed(3)})`;
      const enter = easeOut(span(p, 0.52, 0.72));
      const shift = pinned && W >= 1100 ? 1 : 0;
      lead.style.transform = `translate(${(mix(-60, 0, enter) * shift).toFixed(1)}%, ${(mix(24, 0, enter) * (1 - shift)).toFixed(1)}px)`;
      side.style.transform = `translate(${(mix(60, 0, enter) * shift).toFixed(1)}%, ${(mix(24, 0, enter) * (1 - shift)).toFixed(1)}px)`;
      lead.style.opacity = side.style.opacity = enter.toFixed(3);

      if (p >= 0.7) devicePlay();
    }

    function clear() {
      words.forEach(w => { w.style.opacity = ''; });
      manifesto.querySelectorAll('em').forEach(em => em.style.removeProperty('--mark'));
      [manifesto, card, lead, side, box].forEach(el => {
        el.style.transform = el.style.opacity = el.style.clipPath = el.style.visibility = '';
      });
    }

    // Desktop: cena guiada pela rolagem.
    const pinnedScene = {
      el: section,
      update(rect, vh) {
        if (!motion() || !desktop.matches) return;
        render(pinnedProgress(rect, stage), stage.clientWidth, stage.clientHeight, true);
      },
    };
    scenes.push(pinnedScene);

    // Celular: manifesto acende com a rolagem e o card entra uma vez, por tempo, ao aparecer.
    let mobilePlayed = false;
    const mobileScene = {
      el: section,
      update(rect, vh) {
        if (!motion() || desktop.matches) return;
        const m = manifesto.getBoundingClientRect();
        lightWords(words, clamp((vh * 0.88 - m.top) / (vh * 0.55)));
        if (mobilePlayed) return;
        const c = card.getBoundingClientRect();
        if (c.top < vh * 0.78) {
          mobilePlayed = true;
          const start = performance.now();
          const step = now => {
            const t = clamp((now - start) / 1500);
            render(mix(0.32, 0.86, t), card.clientWidth, card.clientHeight, false);
            if (t < 1) requestAnimationFrame(step);
            else { card.style.clipPath = ''; devicePlay(); }
          };
          requestAnimationFrame(step);
        } else {
          render(0.32, card.clientWidth, card.clientHeight, false);
        }
      },
    };
    scenes.push(mobileScene);

    // Quem navega pelo teclado leva a cena direto ao estado final.
    card.addEventListener('focusin', () => {
      if (!motion() || !desktop.matches) return;
      const p = pinnedProgress(section.getBoundingClientRect(), stage);
      if (p >= 0.74 && p <= 0.98) return;
      scrollToY(() => pinnedScrollY(section, stage, 0.8));
    });

    const reset = () => { clear(); mobilePlayed = false; schedule(); };
    desktop.addEventListener('change', reset);
    reduced.addEventListener('change', reset);
  }

  /* ---------- Reconhecimentos ---------- */
  const awards = document.querySelector('[data-awards]');
  if (awards) setupAwards(awards);

  function setupAwards(section) {
    const stage = section.querySelector('.awards-stage');
    const heading = section.querySelector('[data-awards-heading]');
    const title = heading.querySelector('h2');
    const note = heading.querySelector('p');
    const cards = [...section.querySelectorAll('.award')];
    const finale = section.querySelector('[data-awards-finale]');
    const photo = finale.querySelector('img');
    const caption = finale.querySelector('figcaption');
    const layoutWide = [[-0.27, -2.2], [0.25, 1.8], [-0.1, -1.2], [0.22, 2.4]];
    const layoutNarrow = [[-0.05, -1.6], [0.05, 1.4], [-0.04, -1], [0.04, 1.8]];
    const starts = [0.05, 0.17, 0.29, 0.41];
    const travel = 0.34;

    function render(p, W, H) {
      const wide = W >= 768;
      const layout = wide ? layoutWide : layoutNarrow;
      const intro = easeOut(span(p, -0.08, 0.04));
      const dim = span(p, 0.06, 0.16);
      const leave = easeInOut(span(p, 0.7, 0.8));
      title.style.opacity = (intro * (1 - 0.6 * dim) * (1 - leave)).toFixed(3);
      title.style.transform = `translateY(${mix(40, 0, intro).toFixed(1)}px) scale(${mix(1, 0.96, dim).toFixed(3)})`;
      note.style.opacity = (intro * (1 - dim)).toFixed(3);

      cards.forEach((card, i) => {
        const t = span(p, starts[i], starts[i] + travel);
        const [x, tilt] = layout[i];
        const y = mix(H * 0.78, -H * 0.98, t);
        card.style.transform = `translate3d(${(x * W).toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${mix(tilt, -tilt * 0.4, t).toFixed(2)}deg)`;
      });

      // A foto da Semana Jurídica abre do centro até ocupar o palco.
      const open = easeInOut(span(p, 0.72, 0.9));
      const ix = mix(W * 0.32, 0, open);
      const iy = mix(H * 0.3, 0, open);
      finale.style.visibility = p > 0.72 ? 'visible' : 'hidden';
      finale.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${mix(24, 0, open).toFixed(1)}px)`;
      photo.style.transform = `scale(${mix(1.18, 1, open).toFixed(3)})`;
      const words = easeOut(span(p, 0.86, 0.96));
      caption.style.opacity = words.toFixed(3);
      caption.style.transform = `translateY(${mix(30, 0, words).toFixed(1)}px)`;
    }

    function clear() {
      [title, note, finale, photo, caption, ...cards].forEach(el => {
        el.style.transform = el.style.opacity = el.style.clipPath = el.style.visibility = '';
      });
    }

    scenes.push({
      el: section,
      update(rect, vh) {
        if (!motion()) return;
        render(pinnedProgress(rect, stage), stage.clientWidth, stage.clientHeight);
      },
    });

    // Cada card focado pelo teclado é trazido ao centro do palco.
    cards.forEach((card, i) => {
      card.addEventListener('focusin', () => {
        if (!motion()) return;
        scrollToY(() => pinnedScrollY(section, stage, starts[i] + travel * (0.78 / 1.76)));
      });
    });
    reduced.addEventListener('change', () => { clear(); schedule(); });
  }

  /* ---------- Faixa de carreiras ---------- */
  const marquees = [...document.querySelectorAll('[data-marquee]')].map(el => {
    const track = el.querySelector('.marquee-track');
    const copy = track.cloneNode(true);
    el.append(copy);
    const words = [...el.querySelectorAll('.marquee-track span')];
    return { el, tracks: [track, copy], words, dir: Number(el.dataset.marquee), x: 0, visible: false };
  });
  if (marquees.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { marquees.find(m => m.el === e.target).visible = e.isIntersecting; });
    });
    marquees.forEach(m => io.observe(m.el));
    let lastY = scrollY;
    let velocity = 0;
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(64, now - last);
      last = now;
      const dy = scrollY - lastY;
      lastY = scrollY;
      velocity = mix(velocity, Math.abs(dy) / Math.max(dt, 1), 0.12);
      if (motion()) {
        for (const m of marquees) {
          if (!m.visible) continue;
          const width = m.tracks[0].offsetWidth;
          const speed = (0.032 + velocity * 0.45) * dt;
          m.x = (m.x - speed * m.dir) % width;
          if (m.x > 0) m.x -= width;
          m.tracks.forEach(t => { t.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`; });
          // A palavra que cruza o centro da tela acende; as outras ficam em cinza-azulado.
          const center = innerWidth / 2;
          const reach = innerWidth * 0.16;
          for (const word of m.words) {
            const box = word.getBoundingClientRect();
            const distance = Math.abs(box.left + box.width / 2 - center);
            const f = clamp(1 - Math.max(0, distance - box.width * 0.3) / reach);
            word.style.setProperty('--focus', (f * f * (3 - 2 * f)).toFixed(3));
          }
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Preferência de movimento muda em tempo real ---------- */
  reduced.addEventListener('change', () => {
    root.classList.toggle('v4-motion', motion());
    if (motion()) startLenis(); else stopLenis();
    marquees.forEach(m => {
      m.tracks.forEach(t => { t.style.transform = ''; });
      m.words.forEach(w => w.style.removeProperty('--focus'));
    });
    schedule();
  });

  startLenis();
  schedule();
  addEventListener('load', schedule, { once: true });
})();
