// Boot na ordem do DOM: nav → filme → rodapé → vitrine.
import { criaFilme } from './filme.js';
import { criaRolagem } from './core/rolagem.js';
import { criaBarra } from './core/barra.js';
import { criaVitrine } from './vitrine.js';
import { criaMenu } from './menu.js';
import { criaCardapio } from './cardapio.js';

const html = document.documentElement;
const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  history.scrollRestoration = 'manual';
} catch {
  /* navegador antigo */
}

const secao = document.getElementById('filme');
const filme = criaFilme({ secao, reduzido });
const cardapio = criaCardapio({ reduzido });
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
    try {
      history.replaceState(null, '', `#${id}`);
    } catch {
      /* sem history */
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

async function boot() {
  await filme.inicia();
  cardapio.mede();
  barra.mede();

  // abriu por uma âncora: vai direto, sem passar o filme
  const id = decodeURIComponent(location.hash.slice(1));
  const y = id ? yDaAncora(id) : null;
  if (y != null) {
    rolagem.salto(y);
    filme.salta();
  } else {
    rolagem.salto(0);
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
  });
}

boot();
