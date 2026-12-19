// O motor do filme: uma tela presa enquanto a trilha passa; a rolagem escolhe o quadro.
// Dois modos, com o mesmo roteiro (src/js/cenas.js):
//  · pintura: uma pintura por capítulo, com câmera (zoom e deriva) e fusão nas emendas;
//  · quadros: se src/js/manifesto.js tiver os capítulos (gerado por `npm run quadros` a partir dos clipes),
//    toca a sequência de quadros de cada capítulo.
// Nada trava a rolagem: o filme só persegue a posição dela, sem nunca pular partes.
import { CAPITULOS, QUADROS, FADE_PADRAO } from './cenas.js';
import { MANIFESTO } from './manifesto.js';

const LARG = 1920;
const ALT = 1080;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function criaFilme({ secao, reduzido }) {
  const tela = secao.querySelector('.filme__tela');
  const canvas = secao.querySelector('.filme__canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const cenasEl = [...secao.querySelectorAll('.cena')];
  const legendas = [...secao.querySelectorAll('[data-legenda]')];
  const ancoras = [...secao.querySelectorAll('[data-ancora]')];
  const veus = { topo: secao.querySelector('.filme__veu--topo'), pe: secao.querySelector('.filme__veu--pe') };
  const titulos = [...secao.querySelectorAll('[data-ajusta]')];
  const veuLados = { esquerda: secao.querySelector('.filme__veu--esquerda'), direita: secao.querySelector('.filme__veu--direita') };
  const rodape = [...document.querySelectorAll('.rodape, .vl-tech-credit-bar')];
  // o que vem depois do filme: o cardápio (sobe em cúpula durante uma tela extra da galeria) ou o rodapé
  const depois = document.getElementById('cardapio');

  const N = CAPITULOS.length;
  // resolve no primeiro quadro desenhado (o pré-carregamento espera por ele)
  let avisaPronto;
  const quandoPronto = new Promise((r) => (avisaPronto = r));
  const cenas = cenasEl.map((el) => ({
    el,
    cap: Number(el.dataset.cap),
    de: Number(el.dataset.de),
    ate: Number(el.dataset.ate),
    on: false,
  }));

  // ---- estado ----
  let modo = 'pintura';
  let manifesto = null;
  let cssW = 1, cssH = 1, dpr = 1, emPe = false;
  let topoSecao = 0, telaH = 1;
  const inicioCap = new Float64Array(N + 1); // em px de rolagem, relativo ao topo da seção
  let alvo = 0; // t em capítulos (0..N), vindo da rolagem
  let atual = 0; // t mostrado: persegue o alvo
  let desenhado = -1;
  let salaAtual = -1;
  let veuAtual = '';
  let pronto = false;
  const aoMudarSala = new Set();

  // ---- imagens (modo pintura) ----
  const pinturas = CAPITULOS.map(() => ({ deitada: null, empe: null }));
  const fila = [];
  let carregando = 0;

  const VERSAO_CENA = '2';
  function urlPintura(cap, pe) {
    const c = CAPITULOS[cap];
    return `/cenas/${pe && c.retrato ? c.retrato : c.img}.webp?v=${VERSAO_CENA}`;
  }
  function chavePintura(cap, pe) {
    return pe && CAPITULOS[cap].retrato ? 'empe' : 'deitada';
  }
  function pedePintura(cap, prioridade = false) {
    if (cap < 0 || cap >= N) return;
    const k = chavePintura(cap, emPe);
    if (pinturas[cap][k]) return;
    const img = new Image();
    img.decoding = 'async';
    pinturas[cap][k] = img;
    img._ok = false;
    const carrega = () => {
      carregando++;
      img.onload = () => {
        const fim = () => {
          img._ok = true;
          carregando--;
          desenhado = -1;
          acorda();
          proxima();
        };
        img.decode ? img.decode().then(fim, fim) : fim();
      };
      img.onerror = () => {
        carregando--;
        proxima();
      };
      img.src = urlPintura(cap, emPe);
    };
    carrega.cap = cap;
    if (prioridade) carrega();
    else fila.push(carrega);
    proxima();
  }
  // o capítulo atual e o seguinte passam à frente na fila (depois de um salto, por exemplo)
  let priorizado = -1;
  function prioriza(cap) {
    if (cap === priorizado || !fila.length) return;
    priorizado = cap;
    const peso = (j) => (j.cap === cap ? 0 : j.cap === cap + 1 ? 1 : 2);
    fila.sort((a, b) => peso(a) - peso(b));
  }
  function proxima() {
    while (carregando < 2 && fila.length) fila.shift()();
  }
  function pinturaPronta(cap) {
    const img = pinturas[cap]?.[chavePintura(cap, emPe)];
    return img && img._ok ? img : null;
  }

  // ---- quadros (modo filme de verdade) ----
  const quadros = [];
  function urlQuadro(cap, n) {
    const o = emPe ? 'empe' : 'deitado';
    return `/filme/${o}/c${cap + 1}/${String(n + 1).padStart(4, '0')}.webp`;
  }
  function pedeQuadros(cap) {
    if (!manifesto || cap < 0 || cap >= N) return;
    const chave = emPe ? 'empe' : 'deitado';
    quadros[cap] ??= {};
    if (quadros[cap][chave]) return;
    const total = manifesto.capitulos[cap].quadros;
    const lista = new Array(total);
    quadros[cap][chave] = lista;
    // primeiro um a cada 8, depois preenche: a cena aparece cedo e ganha fluidez
    const ordem = [];
    for (let passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!ordem.includes(i)) ordem.push(i);
    for (const i of ordem) {
      const job = () => {
        carregando++;
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          img._ok = true;
          carregando--;
          desenhado = -1;
          acorda();
          proxima();
        };
        img.onerror = () => {
          carregando--;
          proxima();
        };
        img.src = urlQuadro(cap, i);
        lista[i] = img;
      };
      job.cap = cap;
      fila.push(job);
    }
    proxima();
  }
  function quadroMaisPerto(cap, n) {
    const lista = quadros[cap]?.[emPe ? 'empe' : 'deitado'];
    if (!lista) return null;
    for (let d = 0; d < lista.length; d++) {
      const a = lista[n - d], b = lista[n + d];
      if (a && a._ok) return a;
      if (b && b._ok) return b;
    }
    return null;
  }

  // ---- câmera ----
  function retangulo(spec, pe, cap) {
    const c = CAPITULOS[cap];
    const iw = pe && c.retrato ? ALT : LARG;
    const ih = pe && c.retrato ? LARG : ALT;
    if (spec == null) return [0, 0, iw, ih];
    if (typeof spec === 'string') return QUADROS[spec][pe && c.retrato ? 'empe' : 'deitada'];
    return spec;
  }

  // a área da pintura que aparece na tela no ponto u do capítulo
  function enquadra(cap, u) {
    const c = CAPITULOS[cap];
    const usaRetrato = emPe && !!c.retrato;
    const iw = usaRetrato ? ALT : LARG;
    const ih = usaRetrato ? LARG : ALT;
    let k = u;
    if (c.segura) k = clamp(u * c.telas / (c.telas - c.segura), 0, 1);
    const a = retangulo(c.cam.de, emPe, cap);
    const b = retangulo(c.cam.para, emPe, cap);
    // tamanho em escala logarítmica: a câmera anda em ritmo constante
    const w = Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * k);
    const h = w * (a[3] / a[2] + (b[3] / b[2] - a[3] / a[2]) * k);
    const ax = a[0] + a[2] / 2, ay = a[1] + a[3] / 2;
    const bx = b[0] + b[2] / 2, by = b[1] + b[3] / 2;
    let cx = ax + (bx - ax) * k;
    let cy = ay + (by - ay) * k;
    const escala = Math.max(cssW / w, cssH / h);
    const vw = cssW / escala, vh = cssH / escala;
    // galeria inteira numa tela larga: puxa o corte para o alto da parede, sumindo na emenda
    if (c.topo && vh < h) {
      const peso = c.topo === 'de' ? 1 - k : k;
      cy += (vh / 2 - cy) * peso;
    }
    // celular em pé com pintura deitada: o recorte em 9:16 segue o foco da cena
    if (emPe && !usaRetrato && c.fx != null) cx = c.fx + (cx - LARG / 2) * 0.5;
    const sx = clamp(cx - vw / 2, 0, Math.max(0, iw - vw));
    const sy = clamp(cy - vh / 2, 0, Math.max(0, ih - vh));
    return { sx, sy, vw, vh, iw };
  }

  function desenhaPintura(cap, u, alfa) {
    const img = pinturaPronta(cap);
    if (!img) return false;
    const e = enquadra(cap, u);
    const f = img.naturalWidth / e.iw;
    ctx.globalAlpha = alfa;
    ctx.drawImage(img, e.sx * f, e.sy * f, e.vw * f, e.vh * f, 0, 0, canvas.width, canvas.height);
    return true;
  }

  function desenhaQuadro(cap, u) {
    const total = manifesto.capitulos[cap].quadros;
    const curva = manifesto.capitulos[cap].curva;
    let pos = u * (total - 1);
    if (curva && curva.length > 1) {
      const x = u * (curva.length - 1);
      const i = Math.floor(x);
      const a = curva[i], b = curva[Math.min(i + 1, curva.length - 1)];
      pos = (a + (b - a) * (x - i)) * (total - 1);
    }
    const img = quadroMaisPerto(cap, clamp(Math.round(pos), 0, total - 1));
    if (!img) return false;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const escala = Math.max(canvas.width / iw, canvas.height / ih);
    const w = iw * escala, h = ih * escala;
    ctx.globalAlpha = 1;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return true;
  }

  function desenha(t) {
    const cap = Math.min(N - 1, Math.floor(t));
    const u = t - cap;
    let ok;
    if (modo === 'quadros') {
      ok = desenhaQuadro(cap, u);
    } else {
      const fade = CAPITULOS[cap].fade ?? FADE_PADRAO;
      const mistura = cap < N - 1 ? suave(1 - fade, 1, u) : 0;
      ok = mistura < 1 ? desenhaPintura(cap, u, 1) : false;
      if (mistura > 0) {
        const okProx = desenhaPintura(cap + 1, 0, ok ? mistura : 1);
        ok = ok || okProx;
      }
    }
    if (ok && !pronto) {
      pronto = true;
      secao.classList.add('is-pronto');
      avisaPronto();
    }
    return ok;
  }

  // ---- textos por marco ----
  function atualizaTextos(t) {
    const cap = Math.min(N - 1, Math.floor(t));
    const u = t - cap;
    for (const c of cenas) {
      const ligado = c.cap === cap && u >= c.de && u <= c.ate;
      if (ligado !== c.on) {
        c.on = ligado;
        c.el.classList.toggle('is-on', ligado);
      }
    }
    // véu da cena: só enquanto a frase está no ar
    const ativa = cenas.find((c) => c.on);
    const veu = ativa ? CAPITULOS[ativa.cap].veu || '' : '';
    if (veu !== veuAtual) {
      veuAtual = veu;
      veus.topo.classList.toggle('is-on', veu === 'topo');
      veus.pe.classList.toggle('is-on', veu === 'pe');
      veuLados.esquerda?.classList.toggle('is-on', veu === 'esquerda');
      veuLados.direita?.classList.toggle('is-on', veu === 'direita');
    }
    const sala = CAPITULOS[cap].sala;
    if (sala !== salaAtual) {
      salaAtual = sala;
      aoMudarSala.forEach((fn) => fn(sala));
    }
    // carrega à frente
    prioriza(cap);
    if (modo === 'quadros') {
      pedeQuadros(cap);
      pedeQuadros(cap + 1);
    } else {
      pedePintura(cap, true);
      pedePintura(cap + 1, true);
    }
  }

  // ---- rolagem → t ----
  function tDaRolagem(y) {
    const rel = y - topoSecao;
    if (rel <= 0) return 0;
    for (let i = 0; i < N; i++) {
      if (rel < inicioCap[i + 1]) return i + (rel - inicioCap[i]) / (inicioCap[i + 1] - inicioCap[i]);
    }
    return N - 1e-6;
  }
  function rolagemDoT(t) {
    const cap = Math.min(N - 1, Math.floor(t));
    return topoSecao + inicioCap[cap] + (t - cap) * (inicioCap[cap + 1] - inicioCap[cap]);
  }

  // ---- medidas: só no resize, nunca no scroll ----
  let larguraAntes = 0, alturaAntes = 0;
  function mede(forca = false) {
    const w = tela.clientWidth;
    const h = tela.clientHeight;
    // a barra do celular muda a altura da janela: ignora variações pequenas
    if (!forca && w === larguraAntes && Math.abs(h - alturaAntes) < 160) return false;
    larguraAntes = w;
    alturaAntes = h;
    const pe = w / h < 1;
    const trocouOrientacao = pe !== emPe;
    emPe = pe;
    cssW = w;
    cssH = h;
    telaH = h;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.imageSmoothingQuality = 'high';

    let acc = 0;
    for (let i = 0; i < N; i++) {
      inicioCap[i] = acc;
      acc += CAPITULOS[i].telas * telaH;
    }
    inicioCap[N] = acc;
    // o rodapé sobe por cima da galeria: começa a entrar quando o filme acaba
    // e a página termina com ele inteiro no pé, a galeria ainda presa por trás
    if (depois) {
      depois.style.marginTop = `${-Math.round(telaH)}px`;
      secao.style.height = `${Math.round(acc + 2 * telaH)}px`;
    } else {
      const alturaRodape = rodape.reduce((s, el) => s + el.offsetHeight, 0);
      if (rodape[0]) rodape[0].style.marginTop = `${-Math.round(alturaRodape)}px`;
      secao.style.height = `${Math.round(acc + telaH + alturaRodape)}px`;
    }
    topoSecao = secao.offsetTop;

    // âncoras: no ponto em que a frase da cena já está no ar
    for (const a of ancoras) {
      const cap = Number(a.dataset.ancora);
      const cena = cenas.find((c) => c.cap === cap);
      let u = cap === 0 ? 0 : clamp((cena?.de ?? 0) + 0.12, 0, 0.6);
      if (cap === N - 1) u = 0.86;
      a.style.top = `${Math.round(inicioCap[cap] + u * (inicioCap[cap + 1] - inicioCap[cap]))}px`;
    }

    // legendas em cima da moldura (medida do logo e do índice só aqui, no resize)
    const marcaEl = document.querySelector('.nav__marca');
    const indiceOl = document.querySelector('.nav__indice ol');
    const marca = marcaEl && !pe ? marcaEl.getBoundingClientRect() : null;
    const indice = indiceOl && !pe && indiceOl.offsetWidth > 0 ? indiceOl.getBoundingClientRect() : null;
    for (const l of legendas) {
      const cap = Number(l.dataset.legenda);
      const q = QUADROS[cap === 0 ? 'galeria' : 'fecho'][emPe ? 'empe' : 'deitada'];
      const e = enquadra(cap, cap === 0 ? 0 : 1);
      const borda = q[2] * 0.045;
      const margem = Math.min(24, cssW * 0.04);
      const x = clamp(((q[0] - borda * 0.3 - e.sx) / e.vw) * cssW, margem, cssW - margem - 200);
      const y = ((q[1] - borda - e.sy) / e.vh) * cssH;
      // se a legenda em cima da moldura realmente encostar no logo ou no índice da nav, vai para baixo da moldura
      const lw = l.offsetWidth, lh = l.offsetHeight + 12;
      const topoLeg = y - lh;
      const bateMarca = marca && topoLeg < marca.bottom + 4 && x < marca.right + 8 && x + lw > marca.left - 6;
      const bateIndice = indice && topoLeg < indice.bottom + 6 && x < indice.right + 8 && x + lw > indice.left - 4;
      const bate = bateMarca || bateIndice;
      const yBaixo = ((q[1] + q[3] + borda - e.sy) / e.vh) * cssH + lh;
      l.style.setProperty('--lx', `${x.toFixed(1)}px`);
      l.style.setProperty('--ly', `${(bate ? yBaixo : y).toFixed(1)}px`);
    }

    // título gigante: de borda a borda, com respiro para itálico e descendentes
    for (const t of titulos) {
      const span = t.firstElementChild;
      t.style.setProperty('--t-gigante', '100px');
      const largura = span.offsetWidth;
      const margem = parseFloat(getComputedStyle(t).paddingLeft) * 2;
      let tam = (100 * (w - margem) * 0.985) / Math.max(1, largura);
      tam = Math.min(tam, h * (pe ? 0.135 : 0.21));
      t.style.setProperty('--t-gigante', `${tam.toFixed(2)}px`);
    }

    if (trocouOrientacao && pronto) pedePintura(Math.floor(atual), true);
    alvo = tDaRolagem(window.scrollY);
    desenhado = -1;
    return true;
  }

  // ---- laço: só roda enquanto há o que andar (idle sleep) ----
  let raf = 0;
  let antes = 0;
  const extras = new Set();
  function acorda() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(passo);
  }
  function passo(agora) {
    raf = 0;
    const dt = antes ? clamp((agora - antes) / 1000, 0.001, 0.05) : 1 / 60;
    antes = agora;
    let ocupado = false;
    for (const fn of extras) if (fn(agora)) ocupado = true;

    alvo = tDaRolagem(window.scrollY);
    if (reduzido) {
      atual = alvo;
    } else {
      const dif = alvo - atual;
      if (Math.abs(dif) > 1e-4) {
        // persegue a rolagem: suave, com teto de velocidade, sem pular partes
        let anda = dif * (1 - Math.exp(-8 * dt));
        const teto = 2.6 * dt;
        anda = clamp(anda, -teto, teto);
        atual += anda;
        ocupado = true;
      } else atual = alvo;
    }
    if (Math.abs(atual - desenhado) > 1e-5) {
      // se a imagem ainda não chegou, o onload dela acorda o laço de novo
      if (desenha(atual)) desenhado = atual;
      atualizaTextos(atual);
    }
    if (ocupado) acorda();
    else antes = 0;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      antes = 0;
      acorda();
    }
  });

  async function inicia() {
    if (MANIFESTO && Array.isArray(MANIFESTO.capitulos) && MANIFESTO.capitulos.length === N) {
      manifesto = MANIFESTO;
      modo = 'quadros';
    }
    mede(true);
    atual = alvo;
    atualizaTextos(atual);
    if (modo === 'pintura') {
      pedePintura(Math.floor(atual), true);
      for (let i = 0; i < N; i++) pedePintura(i);
    } else {
      for (let i = 0; i < N; i++) pedeQuadros(i);
    }
    acorda();
  }

  return {
    inicia,
    acorda,
    mede: (forca) => {
      if (mede(forca)) acorda();
    },
    // depois de um corte (véu): mostra o ponto novo na hora, sem passar o filme
    salta() {
      alvo = tDaRolagem(window.scrollY);
      atual = alvo;
      desenhado = -1;
      atualizaTextos(atual);
      acorda();
    },
    rolagemDoT,
    quandoPronto,
    aoMudarSala: (fn) => aoMudarSala.add(fn),
    aCadaQuadro: (fn) => {
      extras.add(fn);
      acorda();
    },
    get telaH() {
      return telaH;
    },
  };
}
