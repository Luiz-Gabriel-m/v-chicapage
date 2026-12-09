// Liga as classes antes do primeiro desenho. is-carregando segura a página atrás do pré-carregamento;
// se o JS principal falhar, sai sozinha em 12 s para o site nunca ficar preso.
(function () {
  var html = document.documentElement;
  html.classList.add('js', 'is-carregando');
  setTimeout(function () {
    html.classList.remove('is-carregando');
  }, 12000);
})();
