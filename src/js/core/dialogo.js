// Diálogo por cima da página: trava a rolagem, deixa o fundo inerte, prende o foco no Tab,
// fecha no Esc ou em qualquer [data-fecha] e devolve o foco a quem abriu.
// Usado pela vitrine e pelo produto do cardápio.
// um diálogo por vez: abrir outro (a sacola por cima da ficha, por exemplo) fecha o atual
let atual = null;

export function criaDialogo(el, { para, segue, antesDeAbrir, aoFechar, tempoSaida = 480 }) {
  const fundoInerte = [...document.querySelectorAll('body > header, body > main, body > footer, .vl-tech-credit-bar, .menu')];
  let quemAbriu = null;
  let aberto = false;
  let tempo = 0;

  const focaveis = () => [...el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea, select')].filter((f) => f.offsetParent !== null);

  function abre(origem) {
    if (aberto) return;
    if (atual && atual !== api) atual.fecha(true);
    atual = api;
    antesDeAbrir?.();
    aberto = true;
    quemAbriu = origem || document.activeElement;
    clearTimeout(tempo);
    el.hidden = false;
    document.documentElement.classList.add('dialogo-aberto');
    fundoInerte.forEach((f) => (f.inert = true));
    para();
    requestAnimationFrame(() => {
      el.classList.add('is-aberta');
      el.querySelector('button[data-fecha]')?.focus({ preventScroll: true });
    });
  }

  function fecha(semFoco = false) {
    if (!aberto) return;
    aberto = false;
    if (atual === api) {
      atual = null;
      document.documentElement.classList.remove('dialogo-aberto');
    }
    el.classList.remove('is-aberta');
    fundoInerte.forEach((f) => (f.inert = false));
    segue();
    tempo = setTimeout(() => {
      el.hidden = true;
      aoFechar?.();
    }, tempoSaida);
    if (!semFoco && quemAbriu instanceof HTMLElement) quemAbriu.focus({ preventScroll: true });
  }

  el.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-fecha]')) fecha();
  });

  document.addEventListener('keydown', (e) => {
    if (!aberto) return;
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

  const api = {
    abre,
    fecha,
    get aberto() {
      return aberto;
    },
  };
  return api;
}
