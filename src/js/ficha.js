// A ficha do produto: clicar num item do cardápio abre a foto grande no círculo, o texto inteiro,
// o preço, a opção (quando há, como Urso M / G), a quantidade e "Adicionar à sacola".
// ← → (ou as setas do teclado) andam pela categoria. Enquanto a foto chega, o fruto do cacau enche.
import { criaDialogo } from './core/dialogo.js';
import { real } from './loja.js';

export function criaFicha({ para, segue, antesDeAbrir, aoAdicionar }) {
  const el = document.getElementById('ficha');
  if (!el) return null;
  const campo = (k) => el.querySelector(`[data-ficha="${k}"]`);
  const foto = el.querySelector('.ficha__foto');
  const img = foto.querySelector('img');
  const anel = el.querySelector('.ficha__anel');
  const opcoesEl = campo('opcoes');
  const qtdEl = campo('qtd');
  const botaoPoe = el.querySelector('[data-ficha-poe]');
  let grupoItens = [], indice = 0, pedido = 0, voltas = 0;
  let produto = null, opcoes = [], escolhida = 0, qtd = 1, tempoPoe = 0;

  function marcaOpcao(k) {
    escolhida = k;
    [...opcoesEl.children].forEach((b, i) => b.setAttribute('aria-checked', String(i === k)));
  }
  function poeQtd(n) {
    qtd = Math.min(99, Math.max(1, n));
    qtdEl.textContent = String(qtd);
  }

  const dialogo = criaDialogo(el, { para, segue, antesDeAbrir });

  function mostra(li) {
    const grupo = li.closest('.cardapio__grupo');
    grupoItens = [...grupo.querySelectorAll('.item')];
    indice = grupoItens.indexOf(li);
    const nome = li.dataset.nome;
    campo('categoria').textContent = grupo.querySelector('h3')?.lastChild?.textContent.trim() || '';
    campo('nome').textContent = nome;
    campo('preco').textContent = li.dataset.preco || '';
    campo('desc').textContent = li.querySelector('.item__desc:not(.item__desc--precos)')?.textContent || '';
    campo('etiqueta').textContent = li.querySelector('.item__etiqueta')?.textContent || '';
    // sacola: opções (botões de escolha), quantidade de volta a 1
    produto = { nome, valor: Number(li.dataset.valor) || 0, apartir: li.hasAttribute('data-apartir') };
    try {
      opcoes = li.dataset.opcoes ? JSON.parse(li.dataset.opcoes) : [];
    } catch {
      opcoes = [];
    }
    opcoesEl.replaceChildren(
      ...opcoes.map(([n, v], i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.dataset.fichaOpcao = i;
        b.textContent = `${n} · ${real(v)}`;
        return b;
      }),
    );
    opcoesEl.hidden = !opcoes.length;
    if (opcoes.length) marcaOpcao(0);
    poeQtd(1);
    clearTimeout(tempoPoe);
    botaoPoe.textContent = 'Adicionar à sacola';
    campo('conta').textContent = `${indice + 1} / ${grupoItens.length}`;
    voltas += 1;
    if (anel) anel.style.transform = `rotate(${voltas * 30}deg)`;

    // foto: some, o fruto enche enquanto baixa, e ela abre do centro quando estiver decodificada
    const url = li.dataset.foto;
    const meu = ++pedido;
    img.classList.remove('is-on');
    foto.classList.toggle('is-vazia', !url);
    if (!url) {
      foto.classList.remove('is-carregando');
      img.removeAttribute('src');
      return;
    }
    foto.classList.add('is-carregando');
    const nova = new Image();
    nova.decoding = 'async';
    nova.src = url;
    const pronta = () => {
      if (meu !== pedido) return; // já trocou de produto
      img.src = url;
      foto.classList.remove('is-carregando');
      requestAnimationFrame(() => img.classList.add('is-on'));
    };
    (nova.decode ? nova.decode() : Promise.resolve()).then(pronta, pronta);
  }

  function passo(d) {
    if (!grupoItens.length) return;
    mostra(grupoItens[(indice + d + grupoItens.length) % grupoItens.length]);
  }

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const botao = e.target.closest('.item__botao');
    if (botao) {
      mostra(botao.closest('.item'));
      dialogo.abre(botao);
      return;
    }
    const seta = e.target.closest('[data-ficha-passo]');
    if (seta) passo(Number(seta.dataset.fichaPasso));
    const opcao = e.target.closest('[data-ficha-opcao]');
    if (opcao) marcaOpcao(Number(opcao.dataset.fichaOpcao));
    const conta = e.target.closest('[data-ficha-qtd]');
    if (conta) poeQtd(qtd + Number(conta.dataset.fichaQtd));
    if (e.target.closest('[data-ficha-poe]') && produto) {
      const o = opcoes[escolhida];
      aoAdicionar?.({ nome: produto.nome, opcao: o ? o[0] : '', valor: o ? o[1] : produto.valor, apartir: produto.apartir }, qtd);
      botaoPoe.textContent = qtd > 1 ? `${qtd} na sacola ✓` : 'Na sacola ✓';
      clearTimeout(tempoPoe);
      tempoPoe = setTimeout(() => (botaoPoe.textContent = 'Adicionar à sacola'), 1800);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!dialogo.aberto) return;
    // setas andam na categoria, menos dentro dos botões de opção
    if (e.target instanceof Element && e.target.closest('[data-ficha-opcao]')) return;
    if (e.key === 'ArrowRight') passo(1);
    else if (e.key === 'ArrowLeft') passo(-1);
  });

  return dialogo;
}
