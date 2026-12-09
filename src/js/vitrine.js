// A vitrine: abre por cima do filme e devolve o foco ao botão que abriu, no mesmo ponto do filme.
import { criaDialogo } from './core/dialogo.js';

export function criaVitrine({ para, segue, antesDeAbrir }) {
  const vitrine = document.getElementById('vitrine');
  if (!vitrine) return;
  const dialogo = criaDialogo(vitrine, { para, segue, antesDeAbrir });

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const abrir = e.target.closest('[data-abre-vitrine]');
    if (!abrir) return;
    e.preventDefault();
    dialogo.abre(abrir);
  });

  return dialogo;
}
