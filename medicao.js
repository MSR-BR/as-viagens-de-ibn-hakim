// Somente a edição pública do livro utiliza esta propriedade.
(() => {
  'use strict';
  const id = 'G-MS39NX1WVX';
  const base = '/as-viagens-de-ibn-hakim/';
  if (location.hostname !== 'msr-br.github.io' || !location.pathname.startsWith(base)) return;

  const choiceKey = 'ibn:estatisticas';
  const startKey = 'ibn:leitura-iniciada';
  const panel = document.querySelector('#preferencias-medicao');
  let permitted = false;
  let started = false;
  let next = null;
  function read(storage, key) {
    try { return window[storage].getItem(key); } catch { return null; }
  }
  function write(storage, key, value) {
    try { window[storage].setItem(key, value); } catch { /* A escolha vale nesta página. */ }
  }
  function tag() { window.dataLayer.push(arguments); }
  function reading() {
    return document.querySelector('article[data-leitura]:not([hidden])');
  }
  function showChapter() {
    const chapter = reading();
    if (permitted && chapter) {
      if (!started && read('sessionStorage', startKey) !== '1') {
        started = true;
        write('sessionStorage', startKey, '1');
        tag('event', 'inicio_leitura', {capitulo: chapter.id});
      }
      if (next && next.to === chapter.id) {
        tag('event', 'proximo_capitulo', {capitulo_origem: next.from, capitulo: chapter.id});
      }
    }
    next = null;
  }
  function enable() {
    if (permitted) return;
    permitted = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'});
    tag('js', new Date());
    tag('config', id, {cookie_domain:'none', cookie_path:base, cookie_prefix:'ibnhakim',
      allow_google_signals:false, allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
    showChapter();
  }
  const resumo = document.querySelector('#ouvir audio');
  if (resumo) {
    function contarOuvinte() {
      if (!permitted) return;
      tag('event', 'inicio_resumo_audio');
      resumo.removeEventListener('playing', contarOuvinte);
    }
    resumo.addEventListener('playing', contarOuvinte);
  }
  const choice = read('localStorage', choiceKey);
  panel.hidden = false;
  panel.open = choice === null;
  const status = panel.querySelector('[data-status]');
  function describe(value) {
    status.textContent = value === 'sim' ? 'Medição ativada. ' :
      value === 'nao' ? 'Medição desativada. ' : '';
  }
  describe(choice);
  if (choice === 'sim') enable();
  panel.addEventListener('click', event => {
    const button = event.target.closest('button[data-escolha]');
    if (!button) return;
    const value = button.dataset.escolha;
    write('localStorage', choiceKey, value);
    describe(value);
    panel.open = false;
    if (value === 'sim') enable();
    else if (permitted) {
      window['ga-disable-' + id] = true;
      for (const item of document.cookie.split(';')) {
        const name = item.trim().split('=')[0];
        if (name.startsWith('ibnhakim')) document.cookie = name + '=; Max-Age=0; Path=' + base;
      }
      location.reload();
    }
  });
  document.addEventListener('click', event => {
    if (!permitted || event.defaultPrevented) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.hasAttribute('download')) {
      const url = new URL(link.href);
      if (url.pathname.endsWith('.epub')) tag('event','download_epub');
      if (url.pathname.endsWith('.pdf')) tag('event','download_pdf');
    }
    const chapter = reading();
    if (link.hasAttribute('data-seguinte') && chapter && !event.ctrlKey && !event.metaKey &&
        !event.shiftKey && !event.altKey) next = {from:chapter.id, to:link.hash.slice(1)};
  });
  window.addEventListener('hashchange', showChapter);
})();
