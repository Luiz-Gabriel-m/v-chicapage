// O menu do celular: abre por baixo da barra, sobre o filme esmaecido. "Menu" vira "Fechar".
export function criaMenu({ para, segue }) {
  const botao = document.querySelector('[data-menu]');
  const menu = document.getElementById('menu');
  const rotulo = botao?.querySelector('.nav__menu-rotulo');
  if (!botao || !menu) return { fecha() {} };
  let aberto = false;
  let tempo = 0;

  function abre() {
    aberto = true;
    clearTimeout(tempo);
    menu.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    if (rotulo) rotulo.textContent = 'Fechar';
    para();
    document.documentElement.classList.add('menu-aberto');
    requestAnimationFrame(() => menu.classList.add('is-aberto'));
  }

  function fecha({ devolveFoco = false } = {}) {
    if (!aberto) return;
    aberto = false;
    menu.classList.remove('is-aberto');
    document.documentElement.classList.remove('menu-aberto');
    botao.setAttribute('aria-expanded', 'false');
    if (rotulo) rotulo.textContent = 'Menu';
    segue();
    tempo = setTimeout(() => (menu.hidden = true), 450);
    if (devolveFoco) botao.focus({ preventScroll: true });
  }

  botao.addEventListener('click', () => (aberto ? fecha() : abre()));
  document.addEventListener('keydown', (e) => {
    if (aberto && e.key === 'Escape') fecha({ devolveFoco: true });
  });
  // voltou para tela larga com o menu aberto
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => m.matches && fecha());

  return {
    fecha,
    get aberto() {
      return aberto;
    },
  };
}
