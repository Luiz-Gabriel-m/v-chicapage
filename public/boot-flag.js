// Liga as classes antes do primeiro desenho. is-carregando segura a página atrás do pré-carregamento;
// se o JS principal falhar, sai sozinha em 12 s para o site nunca ficar preso.
(function () {
  var html = document.documentElement;
  html.classList.add('js', 'is-carregando');
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var recarregou = nav && nav.type === 'reload';
    if (recarregou && location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (!location.hash || recarregou) window.scrollTo(0, 0);
  } catch (e) {
    /* navegador antigo */
  }
  setTimeout(function () {
    html.classList.remove('is-carregando');
  }, 12000);
})();
