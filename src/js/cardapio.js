// Cardápio: sobe por cima do filme com o topo em cúpula, a nav vira tinta sobre o papel creme,
// o nome da categoria troca por máscara e a foto redonda abre do centro com o item em foco.
// Medidas só no resize; no scroll só comparações com números guardados e classes com dirty-check.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// torraInOut em JS (a mesma curva do CSS): cubic-bezier(0.72, 0, 0.14, 1)
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return (x) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const fx = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(fx) < 1e-4 || !d) break;
      t -= fx / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}
const inOut = bezier(0.72, 0, 0.14, 1);

function topoAbsoluto(el) {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
}

export function criaCardapio({ reduzido, aoMudarAltura = () => {} }) {
  const sec = document.getElementById('cardapio');
  if (!sec) return { mede() {}, atualiza() {}, ativo: () => false, yDoGrupo: () => null };
  const html = document.documentElement;
  const nomes = [...sec.querySelectorAll('[data-grupo-nome]')];
  const linksGrupo = [...sec.querySelectorAll('[data-grupo-link]')];
  const chips = sec.querySelector('.cardapio__chips');
  const grupos = [...sec.querySelectorAll('[data-grupo]')];
  const itens = [...sec.querySelectorAll('.item')];
  const fotos = [...sec.querySelectorAll('.cardapio__foto img')];
  const anel = sec.querySelector('.cardapio__anel');
  const legenda = sec.querySelector('.cardapio__legenda');
  const listas = sec.querySelector('.cardapio__listas');
  const resumo = sec.querySelector('.cardapio__abre');
  const botaoAbre = sec.querySelector('[data-abre-cardapio]');
  const pe = sec.querySelector('.cardapio__pe');
  let visiveis = []; // só os itens das categorias abertas têm posição

  let topo = 0, altura = 0, topoPe = 0, vh = 1, largo = true, navH = 60, indiceH = 210;
  let topoGrupos = [], topoItens = [], chipX = [];
  let raioAntes = -1, tintaAntes = null, sobreAntes = null, indiceOcultoAntes = null, grupoAtual = -1, itemAtual = -1;

  function mede() {
    vh = window.innerHeight;
    largo = window.matchMedia('(min-width: 1081px)').matches;
    const navEl = document.getElementById('nav');
    const marcaEl = navEl?.querySelector('.nav__marca');
    const acoesEl = navEl?.querySelector('.nav__acoes');
    const indiceOl = navEl?.querySelector('.nav__indice ol');
    // altura real da faixa superior (logo/botões), sem contar a lista vertical à esquerda
    navH = Math.max(marcaEl?.offsetHeight || 0, acoesEl?.offsetHeight || 0, 56) + 20;
    indiceH = indiceOl ? indiceOl.offsetHeight + 36 : 0;
    topo = topoAbsoluto(sec);
    altura = sec.offsetHeight;
    topoPe = pe ? topoAbsoluto(pe) : topo + altura;
    topoGrupos = grupos.map(topoAbsoluto);
    visiveis[itemAtual]?.classList.remove('is-foco');
    visiveis = listas.hidden ? [] : itens.filter((el) => el.closest('details')?.open);
    topoItens = visiveis.map(topoAbsoluto);
    itemAtual = -1;
    chipX = chips ? [...chips.children].map((c) => c.offsetLeft - 16) : [];
    raioAntes = -1;
  }

  // ---- a foto redonda: uma fila com tempo mínimo, para a rolagem rápida não piscar ----
  let fotoAlvo = null, fotoAtual = fotos[0]?.getAttribute('src') || '', ocupada = false, voltas = 0;
  function pedeFoto(url, nome) {
    if (!url || !largo) return;
    fotoAlvo = { url, nome };
    andaFoto();
  }
  function andaFoto() {
    if (ocupada || !fotoAlvo) return;
    const { url, nome } = fotoAlvo;
    fotoAlvo = null;
    if (url === fotoAtual) {
      if (legenda) legenda.textContent = nome;
      return;
    }
    ocupada = true;
    fotoAtual = url;
    const atual = fotos.find((f) => f.classList.contains('is-topo')) || fotos[0];
    const nova = fotos.find((f) => f !== atual);
    nova.classList.remove('is-on');
    nova.loading = 'eager';
    nova.src = url;
    const mostra = () => {
      if (legenda) legenda.textContent = nome; // a legenda troca junto com a foto
      atual.classList.remove('is-topo');
      nova.classList.add('is-topo');
      void nova.offsetWidth; // garante o estado inicial (fechado) antes de abrir
      nova.classList.add('is-on');
      voltas += 1;
      if (anel) anel.style.transform = `rotate(${voltas * 30}deg)`;
      setTimeout(() => {
        atual.classList.remove('is-on');
        ocupada = false;
        andaFoto();
      }, reduzido ? 60 : 650);
    };
    nova.decode ? nova.decode().then(mostra, mostra) : mostra();
  }

  function marcaGrupo(i) {
    if (i === grupoAtual) return;
    grupoAtual = i;
    // fechado, o título é "Cardápio" (-1); aberto, o nome da categoria da vez
    nomes.forEach((n) => {
      const k = Number(n.dataset.grupoNome);
      n.classList.toggle('is-on', k === i);
      n.classList.toggle('is-acima', k < i);
    });
    linksGrupo.forEach((a) => a.classList.toggle('is-atual', Number(a.dataset.grupoLink) === i));
    if (chips && !largo && chipX[i] != null) chips.scrollTo({ left: chipX[i], behavior: reduzido ? 'auto' : 'smooth' });
  }

  function atualiza(y) {
    // cúpula: da borda de baixo da tela até o topo, o raio vai de 30vh (18vh no celular) a 0
    const p = clamp(1 - (topo - y) / vh, 0, 1);
    const raio = reduzido ? 0 : Math.round((largo ? 30 : 18) * (1 - inOut(p)) * 10) / 10;
    if (raio !== raioAntes) {
      raioAntes = raio;
      sec.style.clipPath = raio <= 0 ? 'none' : `inset(0 round 50% 50% 0 0 / ${raio}vh ${raio}vh 0 0)`;
    }
    // a nav fica em tinta enquanto a faixa superior dela está sobre o papel
    const linhaNav = y + navH * 0.55;
    const tinta = linhaNav >= topo && linhaNav < topo + altura;
    if (tinta !== tintaAntes) {
      tintaAntes = tinta;
      html.classList.toggle('nav-tinta', tinta);
    }
    // do cardápio até o fim da página (rodapé): libera o botão flutuante da sacola fora do filme
    const sobre = y + vh * 0.45 >= topo;
    if (sobre !== sobreAntes) {
      sobreAntes = sobre;
      html.classList.toggle('sobre-cardapio', sobre);
    }
    // no pé do cardápio (Adicionais/Endereço) e no rodapé, recolhe o índice lateral para não cruzar textos
    const ocultaIndice = largo && indiceH > 0 && y + indiceH + 24 >= topoPe;
    if (ocultaIndice !== indiceOcultoAntes) {
      indiceOcultoAntes = ocultaIndice;
      html.classList.toggle('nav-indice-oculto', ocultaIndice);
    }
    if (y + vh < topo) return;
    // categoria da vez: só troca entre categorias realmente abertas; tudo fechado fica em "Cardápio" (-1)
    const linha = y + vh * 0.42;
    let g = -1;
    if (!listas.hidden) {
      const abertos = [];
      for (let k = 0; k < grupos.length; k++) if (grupos[k].open) abertos.push(k);
      if (abertos.length) {
        g = abertos[0];
        for (const k of abertos) if (topoGrupos[k] <= linha) g = k;
      }
    }
    marcaGrupo(g);
    // item em foco (computador): o que cruza a metade da tela
    if (largo && visiveis.length) {
      const meio = y + vh * 0.5;
      let a = 0, b = topoItens.length - 1, i = 0;
      while (a <= b) {
        const m = (a + b) >> 1;
        if (topoItens[m] <= meio) {
          i = m;
          a = m + 1;
        } else b = m - 1;
      }
      if (i !== itemAtual) {
        visiveis[itemAtual]?.classList.remove('is-foco');
        itemAtual = i;
        const el = visiveis[i];
        el.classList.add('is-foco');
        if (el.dataset.foto) pedeFoto(el.dataset.foto, el.dataset.nome);
      }
    }
  }

  // ---- fechado até pedir: o botão mostra a lista; cada categoria abre e fecha sozinha ----
  function abreLista() {
    if (!listas.hidden) return;
    listas.hidden = false;
    resumo.hidden = true;
    botaoAbre?.setAttribute('aria-expanded', 'true');
  }
  let tempoAltura = 0;
  function mudouAltura() {
    aoMudarAltura();
    // a sanfona desliza 0,6 s: mede de novo quando ela assenta
    clearTimeout(tempoAltura);
    tempoAltura = setTimeout(aoMudarAltura, 650);
  }
  botaoAbre?.addEventListener('click', () => {
    abreLista();
    mudouAltura();
    listas.querySelector('summary')?.focus({ preventScroll: true });
  });
  // toggle não borbulha: escuta na captura
  sec.addEventListener('toggle', (e) => { if (e.target.matches?.('details')) mudouAltura(); }, true);

  // passar o mouse num item também troca a foto
  sec.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || html.classList.contains('is-scrolling')) return;
    const el = e.target instanceof Element ? e.target.closest('.item[data-foto]') : null;
    if (el) pedeFoto(el.dataset.foto, el.dataset.nome);
  });

  // ---- horário ao vivo, pelo relógio de Toledo (America/Sao_Paulo) ----
  try {
    const semana = JSON.parse(sec.dataset.horario || '[]');
    const partes = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date())
        .map((p) => [p.type, p.value]),
    );
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.weekday);
    const agora = Number(partes.hour) * 60 + Number(partes.minute);
    const min = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
    const h = (s) => s.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
    const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const status = sec.querySelector('[data-status]');
    const texto = sec.querySelector('[data-status-texto]');
    sec.querySelector(`tr[data-dia="${dia}"]`)?.classList.add('is-hoje');
    const hoje = semana[dia];
    if (hoje && agora >= min(hoje[0]) && agora < min(hoje[1])) {
      status.classList.add('is-aberto');
      texto.textContent = `Aberto agora · fecha às ${h(hoje[1])}`;
    } else {
      let d = dia, abre = null;
      if (hoje && agora < min(hoje[0])) abre = `hoje às ${h(hoje[0])}`;
      for (let k = 1; !abre && k <= 7; k++) {
        d = (dia + k) % 7;
        if (semana[d]) abre = `${k === 1 ? 'amanhã' : NOMES[d]} às ${h(semana[d][0])}`;
      }
      texto.textContent = abre ? `Fechado agora · abre ${abre}` : 'Fechado agora';
    }
  } catch {
    /* sem Intl com fuso: fica só a tabela */
  }

  return {
    mede,
    atualiza,
    ativo: (y) => y + navH >= topo && y < topo + altura,
    // destino de um link de categoria: o topo do grupo, abaixo da nav (e das categorias no celular)
    yDoGrupo(id) {
      const el = document.getElementById(id);
      if (!el || !sec.contains(el) || !el.matches('details')) return null;
      // link de categoria: abre o cardápio e a categoria antes de medir o destino
      abreLista();
      if (!el.open) el.open = true;
      aoMudarAltura();
      const folga = largo ? Math.max(120, vh * 0.16) : navH + (chips?.offsetHeight || 0) + 12;
      return Math.max(0, topoAbsoluto(el) - folga);
    },
    get topo() {
      return topo;
    },
  };
}
