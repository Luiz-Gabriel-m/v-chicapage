// A vitrine: abre por cima do filme, prende o foco, fecha no ×, no Esc ou com um clique fora
// e devolve o foco ao botão que abriu, no mesmo ponto do filme.
export function criaVitrine({ para, segue, antesDeAbrir }) {
  const vitrine = document.getElementById('vitrine');
  if (!vitrine) return;
  const fundoInerte = [...document.querySelectorAll('body > header, body > main, body > footer, .vl-tech-credit-bar, .menu')];
  let quemAbriu = null;
  let aberta = false;
  let tempo = 0;

  const focaveis = () =>
    [...vitrine.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);

  function abre(botao) {
    if (aberta) return;
    antesDeAbrir?.();
    aberta = true;
    quemAbriu = botao || document.activeElement;
    clearTimeout(tempo);
    vitrine.hidden = false;
    fundoInerte.forEach((el) => (el.inert = true));
    para();
    requestAnimationFrame(() => {
      vitrine.classList.add('is-aberta');
      vitrine.querySelector('.vitrine__fechar')?.focus({ preventScroll: true });
    });
  }

  function fecha() {
    if (!aberta) return;
    aberta = false;
    vitrine.classList.remove('is-aberta');
    fundoInerte.forEach((el) => (el.inert = false));
    segue();
    tempo = setTimeout(() => (vitrine.hidden = true), 480);
    if (quemAbriu instanceof HTMLElement) quemAbriu.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const abrir = e.target.closest('[data-abre-vitrine]');
    if (abrir) {
      e.preventDefault();
      abre(abrir);
      return;
    }
    if (aberta && e.target.closest('[data-fecha-vitrine]')) fecha();
  });

  document.addEventListener('keydown', (e) => {
    if (!aberta) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      fecha();
      return;
    }
    if (e.key === 'Tab') {
      const lista = focaveis();
      if (!lista.length) return;
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    }
  });

  return { abre, fecha };
}
