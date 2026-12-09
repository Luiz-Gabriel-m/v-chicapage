// A ficha do produto: clicar num item do cardápio abre a foto grande no círculo, o texto inteiro,
// o preço e os pedidos (delivery e WhatsApp com o nome do produto). ← → (ou as setas do teclado)
// andam pela categoria. Enquanto a foto chega, o fruto do cacau enche (o .carregando).
import { criaDialogo } from './core/dialogo.js';

export function criaFicha({ para, segue, antesDeAbrir }) {
  const el = document.getElementById('ficha');
  if (!el) return null;
  const campo = (k) => el.querySelector(`[data-ficha="${k}"]`);
  const foto = el.querySelector('.ficha__foto');
  const img = foto.querySelector('img');
  const anel = el.querySelector('.ficha__anel');
  const fone = el.dataset.whats;
  let grupoItens = [], indice = 0, pedido = 0, voltas = 0;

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
    campo('whats').href = `https://wa.me/${fone}?text=${encodeURIComponent(`Olá! Quero pedir: ${nome}`)}`;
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
  });
  document.addEventListener('keydown', (e) => {
    if (!dialogo.aberto) return;
    if (e.key === 'ArrowRight') passo(1);
    else if (e.key === 'ArrowLeft') passo(-1);
  });

  return dialogo;
}
