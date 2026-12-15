/* Abertura da V4 (F5 e primeira visita), ver "Abertura" no v4.css.
   Como na versão original (js/intro.js), a tela de carregamento sai 10ms depois do "load" e a
   entrada do hero começa no mesmo instante; um tempo de segurança nunca a segura por mais de 8s.
   O título "Direito" é digitado letra a letra, com o cursor andando junto e piscando no fim.
   Se a página abrir com o hero fora da tela (âncora ou rolagem restaurada), a entrada é pulada. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('intro-on')) return;

  const hero = document.querySelector('.hero');
  const title = hero?.querySelector('h1');
  if (!title) return;

  // O leitor de tela lê o título inteiro desde o começo; as letras são só visuais.
  const word = title.textContent.trim();
  title.setAttribute('aria-label', word);
  title.textContent = '';
  const caret = document.createElement('span');
  caret.className = 'type-caret';
  caret.setAttribute('aria-hidden', 'true');
  const letters = [...word].map(char => {
    const letter = document.createElement('span');
    letter.className = 'type-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = char;
    title.append(letter);
    return letter;
  });
  title.prepend(caret);
  title.classList.add('is-typing');

  const finishTyping = () => {
    letters.forEach(letter => letter.classList.add('is-typed'));
    letters.at(-1).after(caret);
    title.classList.remove('is-typing');
  };

  // Ritmo de quem digita: a primeira letra demora um pouco mais, as outras variam entre ~80 e ~150ms.
  const typeLetters = startDelay => {
    let at = startDelay;
    letters.forEach((letter, index) => {
      at += index === 0 ? 0 : 82 + Math.round(Math.random() * 68);
      setTimeout(() => {
        letter.classList.add('is-typed');
        letter.after(caret);
        if (index === letters.length - 1) setTimeout(() => title.classList.remove('is-typing'), 160);
      }, at);
    });
  };

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    const skip = scrollY > hero.offsetHeight * 0.4 || (location.hash.length > 1 && location.hash !== '#inicio-da-pagina');
    if (skip) root.classList.add('intro-skip');
    setTimeout(() => {
      root.classList.add('intro-ready');
      if (skip) finishTyping();
      else typeLetters(420);
      setTimeout(() => root.classList.add('intro-done'), 3200);
    }, 10);
  };

  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
  setTimeout(start, 8000);
})();
