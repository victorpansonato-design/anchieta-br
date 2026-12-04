/* ==========================================================================
   Intro trigger (clone of Univet's load sequence, see css/intro.css)
   Like the original theme, whose loader does a 10ms delay and then a 300ms
   fadeOut on the window "load" event, the loader leaves 10ms after "load" and
   the hero intro starts at the same moment. A safety timer never keeps the
   loader for more than 8s.
   ========================================================================== */
(() => {
  const root = document.documentElement;
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    setTimeout(() => root.classList.add('is-ready'), 10);
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
  setTimeout(start, 8000);
})();
