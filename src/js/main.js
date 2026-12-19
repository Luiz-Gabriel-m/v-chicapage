// Boot na ordem do DOM: nav → filme → rodapé → vitrine.
import { criaFilme } from './filme.js';
import { criaRolagem } from './core/rolagem.js';
import { criaBarra } from './core/barra.js';
import { criaVitrine } from './vitrine.js';
import { criaMenu } from './menu.js';
import { criaCardapio } from './cardapio.js';
import { criaLoader } from './loader.js';
import { criaFicha } from './ficha.js';
import { criaSacola } from './sacola.js';

const html = document.documentElement;
const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  history.scrollRestoration = 'manual';
} catch {
  /* navegador antigo */
}

const loader = criaLoader({ reduzido });
const secao = document.getElementById('filme');
const filme = criaFilme({ secao, reduzido });
const cardapio = criaCardapio({
  reduzido,
  // abriu/fechou o cardápio ou uma categoria: a página mudou de altura
  aoMudarAltura: () => {
    cardapio.mede();
    rolagem.redimensiona();
    barra.mede();
    cardapio.atualiza(window.scrollY);
  },
});
const rolagem = criaRolagem({ reduzido, aoRolar: () => filme.acorda() });
const barra = criaBarra({ salto: (y) => rolagem.salto(y) });

filme.aCadaQuadro((agora) => {
  const andando = rolagem.raf(agora);
  barra.atualiza();
  const y = window.scrollY;
  cardapio.atualiza(y);
  marcaSala(cardapio.ativo(y) ? SALA_CARDAPIO : salaFilme);
  return andando;
});

// travar a página por trás do menu e da vitrine
const para = () => {
  rolagem.para();
  if (!rolagem.lenis) html.style.overflow = 'hidden';
};
const segue = () => {
  rolagem.segue();
  if (!rolagem.lenis) html.style.overflow = '';
  filme.acorda();
};

const menu = criaMenu({ para, segue });
criaVitrine({ para, segue, antesDeAbrir: () => menu.fecha() });
const sacola = criaSacola({ para, segue, antesDeAbrir: () => menu.fecha() });
criaFicha({ para, segue, antesDeAbrir: () => menu.fecha(), aoAdicionar: (item, qtd) => sacola?.poe(item, qtd) });

// ---- índice: a sala atual fica branca ----
const linksSala = [...document.querySelectorAll('[data-sala]')];
let salaFilme = 0, salaMostrada = -1;
function marcaSala(sala) {
  if (sala === salaMostrada) return;
  salaMostrada = sala;
  for (const a of linksSala) a.classList.toggle('is-atual', Number(a.dataset.sala) === sala);
}
filme.aoMudarSala((sala) => {
  salaFilme = sala;
  marcaSala(sala);
});
const SALA_CARDAPIO = 7;

// ---- links internos: perto, rola; longe, corta pelo véu ----
function yDaAncora(id) {
  if (id === 'cardapio') return cardapio.topo;
  const yGrupo = cardapio.yDoGrupo(id);
  if (yGrupo != null) return yGrupo;
  const alvo = document.getElementById(id);
  if (!alvo || !secao.contains(alvo)) return null;
  return secao.offsetTop + alvo.offsetTop;
}

document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const id = link.getAttribute('href').slice(1);
  const y = yDaAncora(id);
  if (y == null) return;
  e.preventDefault();
  const estavaNoMenu = menu.aberto;
  menu.fecha();
  const vai = () => {
    rolagem.irPara(y, { aoCortar: () => filme.salta() });
    if (location.hash) {
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {
        /* sem history */
      }
    }
    if (id === 'cacau' && link.classList.contains('pular')) document.getElementById('cacau')?.focus({ preventScroll: true });
  };
  // com o menu aberto, espera a rolagem destravar
  if (estavaNoMenu) requestAnimationFrame(vai);
  else vai();
});

// ---- medidas: no resize (com debounce), nunca no scroll ----
let tempoResize = 0;
window.addEventListener('resize', () => {
  clearTimeout(tempoResize);
  tempoResize = setTimeout(() => {
    filme.mede();
    cardapio.mede();
    cardapio.atualiza(window.scrollY);
    rolagem.redimensiona();
    barra.mede();
  }, 120);
});

// ---- detecta interação de rolagem e limpa hash antigo ----
let usuarioRolou = false;
function marcaInteracaoRolagem() {
  usuarioRolou = true;
  if (location.hash) {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {
      /* sem history */
    }
  }
}
window.addEventListener('wheel', marcaInteracaoRolagem, { passive: true });
window.addEventListener('touchmove', marcaInteracaoRolagem, { passive: true });

function ehRecarregamento() {
  try {
    const nav = performance.getEntriesByType?.('navigation')?.[0];
    return nav?.type === 'reload';
  } catch {
    return false;
  }
}

async function boot() {
  rolagem.para(); // travada atrás do pré-carregamento
  const recarregou = ehRecarregamento();
  if (recarregou && location.hash) {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {
      /* sem history */
    }
  }
  const id = recarregou ? '' : decodeURIComponent(location.hash.slice(1));
  if (!id || id === 'inicio') {
    window.scrollTo(0, 0);
    rolagem.salto(0);
  }
  await filme.inicia();
  cardapio.mede();
  barra.mede();

  // abriu por uma âncora externa (ex.: link direto /#cardapio): vai direto, sem passar o filme
  const y = id && id !== 'inicio' ? yDaAncora(id) : null;
  const vaiParaTopo = () => {
    window.scrollTo(0, 0);
    rolagem.salto(0);
    filme.salta();
  };
  if (y != null) {
    rolagem.salto(y);
    filme.salta();
  } else {
    vaiParaTopo();
  }

  // o título gigante depende da fonte: mede de novo quando ela chega
  document.fonts?.ready.then(() => {
    filme.mede(true);
    cardapio.mede();
    rolagem.redimensiona();
    barra.mede();
  });
  window.addEventListener('load', () => {
    cardapio.mede();
    barra.mede();
    rolagem.redimensiona();
    if (y == null && !usuarioRolou && window.scrollY !== 0) vaiParaTopo();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && y == null && !usuarioRolou) vaiParaTopo();
  });

  // o pré-carregamento sai quando a primeira pintura está na tela e as fontes chegaram (no máximo 7 s);
  // aberto direto no cardápio, o filme não aparece: só as fontes
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const noCardapio = y != null && y >= cardapio.topo - filme.telaH;
  await Promise.race([Promise.all([noCardapio ? null : filme.quandoPronto, document.fonts?.ready]), espera(7000)]);
  await loader.fim();
  if (y == null && window.scrollY !== 0) vaiParaTopo();
  rolagem.segue();
  filme.acorda();
}

boot();
