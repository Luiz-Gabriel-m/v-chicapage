// A sacola: os produtos escolhidos no cardápio ficam guardados no navegador (localStorage) e o pedido
// vai como resumo para o WhatsApp da loja, que combina pagamento e entrega na conversa.
// Sem innerHTML: as linhas são montadas com createElement e textContent.
import { criaDialogo } from './core/dialogo.js';
import { WHATSAPP, NOME_LOJA, real } from './loja.js';

const CHAVE = 'vc-sacola';
const MAX_QTD = 99;

function carrega() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE) || '[]');
    if (!Array.isArray(lista)) return [];
    return lista
      .filter((i) => i && typeof i.nome === 'string' && Number.isFinite(i.valor) && Number.isInteger(i.qtd) && i.qtd > 0)
      .map((i) => ({ nome: i.nome.slice(0, 120), opcao: typeof i.opcao === 'string' ? i.opcao.slice(0, 60) : '', valor: i.valor, qtd: Math.min(i.qtd, MAX_QTD), apartir: !!i.apartir }));
  } catch {
    return [];
  }
}

const el = (tag, classe, texto) => {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto != null) n.textContent = texto;
  return n;
};

export function criaSacola({ para, segue, antesDeAbrir }) {
  const painel = document.getElementById('sacola');
  const flutua = document.querySelector('[data-abre-sacola]');
  if (!painel) return null;
  const lista = painel.querySelector('[data-sacola="lista"]');
  const vazia = painel.querySelector('[data-sacola="vazia"]');
  const cheia = painel.querySelector('[data-sacola="cheia"]');
  const total = painel.querySelector('[data-sacola="total"]');
  const form = painel.querySelector('form');
  const campoEndereco = painel.querySelector('[data-sacola="endereco"]');
  const aviso = painel.querySelector('[data-sacola="aviso"]');
  const enviado = painel.querySelector('[data-sacola="enviado"]');
  const contaFlutua = flutua?.querySelector('[data-sacola="conta"]');
  const totalFlutua = flutua?.querySelector('[data-sacola="total-flutua"]');

  let itens = carrega();
  const dialogo = criaDialogo(painel, { para, segue, antesDeAbrir });

  const salva = () => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      /* sem storage: a sacola vive só nesta página */
    }
  };
  const soma = () => itens.reduce((s, i) => s + i.valor * i.qtd, 0);
  const quantos = () => itens.reduce((s, i) => s + i.qtd, 0);
  const temAPartir = () => itens.some((i) => i.apartir);

  function linha(item, k) {
    const li = el('li', 'sacola__item');
    const texto = el('div', 'sacola__item-texto');
    texto.append(el('p', 'sacola__item-nome', item.nome));
    const detalhe = [item.opcao, `${item.apartir ? 'a partir de ' : ''}${real(item.valor)} cada`].filter(Boolean).join(' · ');
    texto.append(el('p', 'sacola__item-detalhe', detalhe));
    const passo = el('div', 'sacola__passo');
    const menos = el('button', '', '−');
    menos.type = 'button';
    menos.dataset.sacolaMenos = k;
    menos.setAttribute('aria-label', `Tirar um ${item.nome}`);
    const qtd = el('span', 'sacola__qtd', String(item.qtd));
    qtd.setAttribute('aria-label', `${item.qtd} unidades`);
    const mais = el('button', '', '+');
    mais.type = 'button';
    mais.dataset.sacolaMais = k;
    mais.setAttribute('aria-label', `Pôr mais um ${item.nome}`);
    mais.disabled = item.qtd >= MAX_QTD;
    passo.append(menos, qtd, mais);
    const valor = el('p', 'sacola__item-valor', real(item.valor * item.qtd));
    li.append(texto, passo, valor);
    return li;
  }

  function desenha() {
    lista.replaceChildren(...itens.map(linha));
    const n = quantos();
    vazia.hidden = n > 0;
    cheia.hidden = n === 0;
    total.textContent = `${temAPartir() ? 'a partir de ' : ''}${real(soma())}`;
    document.documentElement.classList.toggle('tem-sacola', n > 0);
    if (flutua) {
      flutua.hidden = n === 0;
      contaFlutua.textContent = n === 1 ? '1 item' : `${n} itens`;
      totalFlutua.textContent = real(soma());
    }
  }

  function poe({ nome, opcao = '', valor, apartir = false }, qtd = 1) {
    const atual = itens.find((i) => i.nome === nome && i.opcao === opcao);
    if (atual) atual.qtd = Math.min(MAX_QTD, atual.qtd + qtd);
    else itens.push({ nome, opcao, valor, qtd: Math.min(MAX_QTD, qtd), apartir });
    salva();
    desenha();
    enviado.hidden = true;
    if (flutua) {
      flutua.classList.remove('is-pulo');
      void flutua.offsetWidth;
      flutua.classList.add('is-pulo');
    }
  }

  painel.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const menos = e.target.closest('[data-sacola-menos]');
    const mais = e.target.closest('[data-sacola-mais]');
    if (menos || mais) {
      const k = Number((menos || mais).dataset[menos ? 'sacolaMenos' : 'sacolaMais']);
      const item = itens[k];
      if (!item) return;
      item.qtd += menos ? -1 : 1;
      if (item.qtd <= 0) itens.splice(k, 1);
      item.qtd = Math.min(item.qtd, MAX_QTD);
      salva();
      desenha();
      // o foco não se perde quando a linha some
      if (!itens.length) painel.querySelector('button[data-fecha]')?.focus();
      else painel.querySelector(`[data-sacola-${menos ? 'menos' : 'mais'}="${Math.min(k, itens.length - 1)}"]`)?.focus();
      return;
    }
    if (e.target.closest('[data-sacola-esvazia]')) {
      itens = [];
      salva();
      desenha();
      enviado.hidden = true;
      painel.querySelector('button[data-fecha]')?.focus();
    }
    // link interno dentro da sacola (Ver cardápio): fecha antes de rolar
    if (e.target.closest('a[href^="#"]')) dialogo.fecha();
  });

  // retirada ou entrega: o endereço só aparece (e só é pedido) na entrega
  form.addEventListener('change', () => {
    const entrega = form.elements.recebe.value === 'entrega';
    campoEndereco.hidden = !entrega;
    form.elements.endereco.required = entrega;
  });

  function mensagem() {
    const f = form.elements;
    const linhas = [`Olá, ${NOME_LOJA}! Quero fazer um pedido pelo site:`, ''];
    for (const i of itens) {
      const nome = i.opcao ? `${i.nome} (${i.opcao})` : i.nome;
      linhas.push(`${i.qtd}x ${nome} — ${i.apartir ? 'a partir de ' : ''}${real(i.valor * i.qtd)}`);
    }
    linhas.push('', `*Total estimado: ${temAPartir() ? 'a partir de ' : ''}${real(soma())}*`);
    linhas.push(f.recebe.value === 'entrega' ? `Entrega em: ${f.endereco.value.trim()}` : 'Retirada na loja');
    linhas.push(`Nome: ${f.nome.value.trim()}`);
    if (f.obs.value.trim()) linhas.push(`Observações: ${f.obs.value.trim()}`);
    linhas.push('', 'Como fica o pagamento?');
    return linhas.join('\n');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!itens.length) return;
    if (!form.reportValidity()) return;
    aviso.textContent = '';
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`;
    // um link de verdade, clicado dentro do gesto do usuário: abre o WhatsApp (app no celular, web no PC)
    const a = el('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
    enviado.hidden = false;
  });

  flutua?.addEventListener('click', () => dialogo.abre(flutua));

  // outra aba mexeu na sacola
  window.addEventListener('storage', (e) => {
    if (e.key !== CHAVE) return;
    itens = carrega();
    desenha();
  });

  desenha();
  return { poe, abre: (origem) => dialogo.abre(origem), fecha: () => dialogo.fecha() };
}
