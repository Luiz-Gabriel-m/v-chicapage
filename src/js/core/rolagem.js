// Rolagem: Lenis com freio (a roda e o trackpad nunca passam de ~1,8 tela por segundo),
// marca .is-scrolling enquanto a página anda e corta por um véu escuro quando o destino é longe.
import Lenis from 'lenis';
import { gsap } from 'gsap';

export function criaRolagem({ reduzido, aoRolar }) {
  const html = document.documentElement;
  const veu = document.querySelector('.veu-corte');
  let lenis = null;

  if (!reduzido) {
    lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false, // no toque, o arrasto e a inércia são os do navegador
      autoRaf: false,
      // freio: limita quanto o alvo pode andar à frente da posição real.
      // Com lerp 0,1 a ~60 Hz a página anda ~6 × essa folga por segundo: 0,3 tela → ~1,8 tela/s.
      virtualScroll(d) {
        const folgaMax = window.innerHeight * 0.3;
        const folga = lenis.targetScroll - lenis.animatedScroll;
        if (d.deltaY > 0) d.deltaY = Math.max(0.001, Math.min(d.deltaY, folgaMax - folga));
        else if (d.deltaY < 0) d.deltaY = Math.min(-0.001, Math.max(d.deltaY, -folgaMax - folga));
        return true;
      },
    });
  }

  // .is-scrolling: o hover só vale com o cursor parado de verdade
  let rolando = false;
  let tempo = 0;
  function marcaRolando() {
    if (!rolando) {
      rolando = true;
      html.classList.add('is-scrolling');
    }
    clearTimeout(tempo);
    tempo = setTimeout(() => {
      rolando = false;
      html.classList.remove('is-scrolling');
    }, 160);
  }

  window.addEventListener(
    'scroll',
    () => {
      marcaRolando();
      aoRolar();
    },
    { passive: true },
  );
  // a roda e as teclas acordam o laço (o Lenis só anda quando recebe raf)
  for (const ev of ['wheel', 'keydown', 'touchstart', 'pointerdown']) {
    window.addEventListener(ev, aoRolar, { passive: true });
  }

  function raf(agora) {
    if (!lenis) return false;
    lenis.raf(agora);
    return Boolean(lenis.isScrolling) || Math.abs(lenis.targetScroll - lenis.animatedScroll) > 0.5;
  }

  // vai até y: perto, rola; longe, corta pelo véu em vez de passar o filme correndo
  let cortando = false;
  function irPara(y, { aoCortar } = {}) {
    const dist = Math.abs(y - window.scrollY);
    const longe = dist > window.innerHeight * 2.6;
    if (!lenis) {
      window.scrollTo(0, y);
      aoCortar?.();
      return;
    }
    if (!longe) {
      lenis.scrollTo(y, { duration: 1.1 + dist / window.innerHeight / 3, easing: (t) => 1 - Math.pow(1 - t, 3) });
      aoRolar();
      return;
    }
    if (cortando) return;
    cortando = true;
    gsap.to(veu, {
      opacity: 1,
      duration: 0.38,
      ease: 'power2.in',
      onComplete() {
        lenis.scrollTo(y, { immediate: true, force: true });
        aoCortar?.();
        gsap.to(veu, {
          opacity: 0,
          duration: 0.6,
          delay: 0.08,
          ease: 'power2.out',
          onComplete: () => (cortando = false),
        });
      },
    });
  }

  function salto(y) {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }

  return {
    lenis,
    raf,
    irPara,
    salto,
    para: () => lenis?.stop(),
    segue: () => lenis?.start(),
    redimensiona: () => lenis?.resize(),
  };
}
