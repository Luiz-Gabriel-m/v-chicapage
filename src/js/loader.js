// Pré-carregamento: o logo da Vó Chica aparece apagado e se enche de baixo para cima enquanto a
// primeira pintura e as fontes chegam, com o termômetro da torra subindo de 25 °C a 135 °C.
// Nunca enche mais rápido que 0,75 por segundo; na segunda visita da sessão, bem mais rápido.
// (O fruto do cacau que enche, .carregando em ficha.css, é o aviso de "carregando" dentro do site.)

export function criaLoader({ reduzido }) {
  const html = document.documentElement;
  const el = document.querySelector('.loader');
  if (!el) {
    html.classList.remove('is-carregando');
    return { fim: async () => {} };
  }
  const cheio = el.querySelector('.loader__cheio');
  const grau = el.querySelector('[data-grau]');

  let visto = false;
  try {
    visto = sessionStorage.getItem('vc-visto') === '1';
    sessionStorage.setItem('vc-visto', '1');
  } catch {
    /* sem storage: sempre a versão inteira */
  }
  const vel = visto || reduzido ? 3 : 0.75;

  const t0 = performance.now();
  let antes = t0, mostrado = 0, terminar = false, aoEncher = null, grauAntes = -1;

  function desenha(v) {
    cheio.style.clipPath = `inset(${((1 - v) * 100).toFixed(2)}% 0 0 0)`;
    const g = Math.round(25 + v * 110);
    if (g !== grauAntes) {
      grauAntes = g;
      grau.textContent = g;
    }
  }

  function quadro(agora) {
    const dt = Math.min(0.1, (agora - antes) / 1000);
    antes = agora;
    // enquanto espera, a meta anda sozinha até 0,85: o logo nunca fica parado
    const meta = terminar ? 1 : 0.85 * (1 - Math.exp(-(agora - t0) / 1800));
    mostrado = Math.min(meta, mostrado + dt * vel);
    desenha(mostrado);
    if (terminar && mostrado >= 1) aoEncher?.();
    else requestAnimationFrame(quadro);
  }
  el.classList.add('is-vivo'); // para de respirar: agora ele enche
  desenha(0);
  requestAnimationFrame(quadro);

  return {
    // enche o que falta, sobe e some; resolve quando o loader já saiu do DOM
    async fim() {
      terminar = true;
      await new Promise((r) => (aoEncher = r));
      el.classList.add('is-saindo');
      // a página aparece por baixo enquanto o logo sai (os textos do hero sobem nessa hora)
      html.classList.remove('is-carregando');
      await new Promise((r) => setTimeout(r, reduzido ? 350 : 1000));
      el.remove();
    },
  };
}
