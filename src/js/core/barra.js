// Barra de rolagem própria: um fio fino que aparece ao rolar, engrossa no hover e se arrasta.
export function criaBarra({ salto }) {
  const barra = document.querySelector('.barra');
  const fio = barra?.querySelector('.barra__fio');
  if (!barra || !fio) return { atualiza() {}, mede() {} };

  let docH = 1, vh = 1, fioH = 40, ultimoY = -1, tempo = 0;

  function mede() {
    docH = document.documentElement.scrollHeight;
    vh = window.innerHeight;
    fioH = Math.max(36, (vh * vh) / docH);
    fio.style.height = `${fioH.toFixed(1)}px`;
    ultimoY = -1;
    atualiza();
  }

  function atualiza() {
    const max = Math.max(1, docH - vh);
    const y = Math.round((window.scrollY / max) * (vh - fioH));
    if (y !== ultimoY) {
      if (ultimoY !== -1) {
        barra.classList.add('is-visivel');
        clearTimeout(tempo);
        tempo = setTimeout(() => barra.classList.remove('is-visivel'), 1100);
      }
      ultimoY = y;
      fio.style.transform = `translate3d(0, ${y}px, 0)`;
    }
  }

  // arrastar o fio, ou clicar no trilho para ir direto
  let pegou = null;
  barra.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const naBarra = e.target === fio;
    const max = Math.max(1, docH - vh);
    const offset = naBarra ? e.clientY - ultimoY : fioH / 2;
    pegou = { offset };
    barra.setPointerCapture(e.pointerId);
    barra.classList.add('is-arrastando');
    const y = ((e.clientY - offset) / (vh - fioH)) * max;
    if (!naBarra) salto(Math.max(0, Math.min(max, y)));
    e.preventDefault();
  });
  barra.addEventListener('pointermove', (e) => {
    if (!pegou) return;
    const max = Math.max(1, docH - vh);
    const y = ((e.clientY - pegou.offset) / (vh - fioH)) * max;
    salto(Math.max(0, Math.min(max, y)));
  });
  const solta = (e) => {
    if (!pegou) return;
    pegou = null;
    barra.classList.remove('is-arrastando');
    try {
      barra.releasePointerCapture(e.pointerId);
    } catch {
      /* já solto */
    }
  };
  barra.addEventListener('pointerup', solta);
  barra.addEventListener('pointercancel', solta);

  return { atualiza, mede };
}
