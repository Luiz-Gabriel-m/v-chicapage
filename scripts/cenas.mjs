// Pinta as nove cenas provisórias do filme (SVG pintado → WebP) em public/cenas/.
// Ficam no lugar dos clipes pintados por IA até eles existirem (ver arquivos/receitas/).
// Uso: npm run cenas
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';

const W = 1920;
const H = 1080;
const OUT = 'public/cenas';
const ESCALA = 1.4; // renderiza a 2688 × 1512 para aguentar o zoom da câmera
mkdirSync(OUT, { recursive: true });

// ---------- utilidades ----------
let semente = 7;
const rnd = () => ((semente = (semente * 16807) % 2147483647) - 1) / 2147483646;
const r = (a, b) => a + rnd() * (b - a);
const ri = (a, b) => Math.floor(r(a, b + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const f = (n) => Math.round(n * 10) / 10;

// pinceladas: muitas elipses translúcidas giradas dão a textura de tinta
function pinceladas(n, [x0, y0, x1, y1], cores, o = {}) {
  const { w = [18, 70], h = [5, 16], rot = [-25, 25], op = [0.05, 0.22] } = o;
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r(x0, x1), y = r(y0, y1);
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r(...w) / 2)}" ry="${f(r(...h) / 2)}" transform="rotate(${f(r(...rot))} ${f(x)} ${f(y)})" fill="${pick(cores)}" opacity="${f(r(...op) * 100) / 100}"/>`;
  }
  return s;
}

function defs(p) {
  return `
  <filter id="${p}pinc" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="4"/>
    <feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}pincfino" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="9"/>
    <feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}suave" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="${p}longe" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="${p}grao" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0 0.03  0.55 0 0 0 -0.2"/>
  </filter>
  <filter id="${p}tela" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="turbulence" baseFrequency="0.012 0.3" numOctaves="1" seed="5"/>
    <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.92  0 0 0 0 0.8  0.18 0 0 0 -0.06"/>
  </filter>
  <linearGradient id="${p}pe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="1"/></linearGradient>
  <radialGradient id="${p}vinheta" cx="50%" cy="50%" r="75%">
    <stop offset="55%" stop-color="#000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000" stop-opacity="0.62"/>
  </radialGradient>
  <linearGradient id="${p}podA" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2c45a"/><stop offset=".55" stop-color="#c98a2a"/><stop offset="1" stop-color="#6e4213"/>
  </linearGradient>
  <linearGradient id="${p}podL" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e88a3e"/><stop offset=".55" stop-color="#b4521f"/><stop offset="1" stop-color="#5a2410"/>
  </linearGradient>
  <linearGradient id="${p}podV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b8493a"/><stop offset=".55" stop-color="#7a2622"/><stop offset="1" stop-color="#3a1010"/>
  </linearGradient>
  <linearGradient id="${p}podG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a7b44e"/><stop offset=".55" stop-color="#6c7a2a"/><stop offset="1" stop-color="#323a12"/>
  </linearGradient>
  <linearGradient id="${p}ouro" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f6dc9a"/><stop offset=".3" stop-color="#b8863c"/><stop offset=".55" stop-color="#e9c77a"/><stop offset=".8" stop-color="#8a5f22"/><stop offset="1" stop-color="#d6b064"/>
  </linearGradient>
  <linearGradient id="${p}ouroInt" x1="1" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#f1d28c"/><stop offset=".5" stop-color="#7a5320"/><stop offset="1" stop-color="#c99a4c"/>
  </linearGradient>
  <radialGradient id="${p}bombom" cx="38%" cy="32%" r="70%">
    <stop offset="0" stop-color="#8a5a3a"/><stop offset=".35" stop-color="#4a2a18"/><stop offset="1" stop-color="#1c0d06"/>
  </radialGradient>
  <radialGradient id="${p}bombomB" cx="38%" cy="32%" r="70%">
    <stop offset="0" stop-color="#fff6e6"/><stop offset=".45" stop-color="#e9d6b8"/><stop offset="1" stop-color="#9c8160"/>
  </radialGradient>
  <radialGradient id="${p}bombomL" cx="38%" cy="32%" r="70%">
    <stop offset="0" stop-color="#c08a5c"/><stop offset=".4" stop-color="#7a4a2a"/><stop offset="1" stop-color="#341a0c"/>
  </radialGradient>`;
}

function acabamento(p, vinheta = true) {
  return `<rect width="${W}" height="${H}" filter="url(#${p}tela)" opacity=".5"/>
  <rect width="${W}" height="${H}" filter="url(#${p}grao)"/>
  ${vinheta ? `<rect width="${W}" height="${H}" fill="url(#${p}vinheta)"/>` : ''}`;
}

// fruto do cacau
function fruto(p, x, y, len, wid, rot, tipo = 'A') {
  const L = len / 2, Wd = wid / 2;
  const corpo = `M ${-L} 0 C ${-L * 0.92} ${-Wd * 1.15} ${L * 0.62} ${-Wd * 1.2} ${L} ${-Wd * 0.05} C ${L * 0.62} ${Wd * 1.2} ${-L * 0.92} ${Wd * 1.15} ${-L} 0 Z`;
  let sulcos = '';
  for (let k = -2; k <= 2; k++) {
    const yy = k * Wd * 0.36;
    sulcos += `<path d="M ${-L * 0.9} ${f(yy * 0.6)} C ${-L * 0.3} ${f(yy * 1.2)} ${L * 0.4} ${f(yy * 1.2)} ${L * 0.92} ${f(yy * 0.2)}" stroke="#000" stroke-opacity=".28" stroke-width="${f(wid * 0.035)}" fill="none"/>`;
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">
    <path d="M ${-L - len * 0.08} 0 L ${-L + 2} 0" stroke="#4a3018" stroke-width="${f(wid * 0.12)}" stroke-linecap="round"/>
    <path d="${corpo}" fill="url(#${p}pod${tipo})"/>
    ${sulcos}
    <ellipse cx="${f(-L * 0.1)}" cy="${f(-Wd * 0.45)}" rx="${f(L * 0.55)}" ry="${f(Wd * 0.18)}" fill="#fff" opacity=".22"/>
  </g>`;
}

function folha(x, y, len, wid, rot, cor = '#2f4a22', luz = '#5d7a36') {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">
    <path d="M0 0 C ${f(len * 0.3)} ${f(-wid)} ${f(len * 0.75)} ${f(-wid)} ${f(len)} 0 C ${f(len * 0.75)} ${f(wid)} ${f(len * 0.3)} ${f(wid)} 0 0 Z" fill="${cor}"/>
    <path d="M0 0 C ${f(len * 0.3)} ${f(-wid)} ${f(len * 0.75)} ${f(-wid)} ${f(len)} 0 C ${f(len * 0.6)} ${f(-wid * 0.25)} ${f(len * 0.3)} ${f(-wid * 0.3)} 0 0 Z" fill="${luz}" opacity=".55"/>
    <path d="M2 0 L ${f(len * 0.96)} 0" stroke="#1a2a12" stroke-opacity=".5" stroke-width="2"/>
  </g>`;
}

function semente_(x, y, s, rot, cor = '#5a3420') {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">
    <ellipse rx="${f(s)}" ry="${f(s * 0.62)}" fill="${cor}"/>
    <ellipse cx="${f(-s * 0.2)}" cy="${f(-s * 0.22)}" rx="${f(s * 0.55)}" ry="${f(s * 0.22)}" fill="#fff" opacity=".13"/>
    <path d="M ${f(-s * 0.8)} 0 Q 0 ${f(s * 0.12)} ${f(s * 0.8)} 0" stroke="#000" stroke-opacity=".35" stroke-width="${f(s * 0.08)}" fill="none"/>
  </g>`;
}

function bombom(p, x, y, s, tipo = '') {
  return `<g transform="translate(${f(x)} ${f(y)})">
    <ellipse cy="${f(s * 0.55)}" rx="${f(s * 1.05)}" ry="${f(s * 0.35)}" fill="#000" opacity=".45"/>
    <circle r="${f(s)}" fill="url(#${p}bombom${tipo})"/>
    <path d="M ${f(-s * 0.6)} ${f(-s * 0.1)} q ${f(s * 0.3)} ${f(-s * 0.35)} ${f(s * 0.6)} 0 t ${f(s * 0.6)} 0" stroke="${tipo === 'B' ? '#6a4a2a' : '#e8c9a0'}" stroke-opacity=".55" stroke-width="${f(s * 0.09)}" fill="none" stroke-linecap="round"/>
    <ellipse cx="${f(-s * 0.35)}" cy="${f(-s * 0.45)}" rx="${f(s * 0.28)}" ry="${f(s * 0.12)}" fill="#fff" opacity=".35" transform="rotate(-30 ${f(-s * 0.35)} ${f(-s * 0.45)})"/>
  </g>`;
}

function svg(p, corpo, w = W, h = H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs(p)}</defs>${corpo}</svg>`;
}

// ---------- 1 · o cacaueiro ----------
function cenaCacaueiro(p) {
  semente = 11;
  let s = `
  <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#22384e"/><stop offset=".3" stop-color="#4f5f6a"/><stop offset=".52" stop-color="#c58b4e"/><stop offset=".64" stop-color="#e9b877"/><stop offset="1" stop-color="#7a5a32"/>
  </linearGradient>
  <radialGradient id="${p}sol" cx="64%" cy="56%" r="40%">
    <stop offset="0" stop-color="#fff0c8" stop-opacity=".95"/><stop offset=".35" stop-color="#f3c47c" stop-opacity=".45"/><stop offset="1" stop-color="#f3c47c" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="${p}tronco" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2a1c12"/><stop offset=".4" stop-color="#6a4a30"/><stop offset=".62" stop-color="#8a6644"/><stop offset="1" stop-color="#1e140c"/>
  </linearGradient>
  <rect width="${W}" height="${H}" fill="url(#${p}ceu)"/>
  <rect width="${W}" height="${H}" fill="url(#${p}sol)"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(520, [0, 0, W, 560], ['#3a4f63', '#5b6b74', '#8a7a68', '#d2a06a', '#e9c48c', '#2c4258'], { w: [40, 160], h: [8, 26], rot: [-8, 8], op: [0.06, 0.2] })}
    ${pinceladas(160, [700, 380, 1700, 640], ['#fbe2ac', '#f4cf8e', '#e8b273'], { w: [50, 180], h: [10, 24], rot: [-6, 6], op: [0.1, 0.3] })}
  </g>
  <g filter="url(#${p}longe)" opacity=".85">`;
  // mata ao longe
  for (let i = 0; i < 46; i++) {
    const x = r(-60, W + 60), y = r(560, 660), rr = r(60, 150);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${pick(['#4a5a3a', '#55623e', '#3d4c30', '#5f6a44'])}" opacity=".9"/>`;
  }
  s += `<rect y="640" width="${W}" height="440" fill="#3a4428"/></g>
  <g filter="url(#${p}pinc)">`;
  for (let i = 0; i < 40; i++) {
    const x = r(-60, W + 60), y = r(660, 760), rr = r(70, 170);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${pick(['#2c3a20', '#33421f', '#26331a', '#3c4a26'])}"/>`;
  }
  s += `<rect y="760" width="${W}" height="320" fill="#241d12"/>
    ${pinceladas(420, [0, 770, W, H], ['#3b2a16', '#5a4022', '#7a5a2e', '#2a1d10', '#8a6a3a'], { w: [20, 70], h: [6, 16], rot: [-40, 40], op: [0.2, 0.55] })}
  </g>`;
  // raios de luz
  s += `<g opacity=".16" filter="url(#${p}suave)">
    <polygon points="1180,380 1300,380 980,1080 760,1080" fill="#ffe2a8"/>
    <polygon points="1420,380 1500,380 1420,1080 1220,1080" fill="#ffe2a8"/>
  </g>`;
  // folhagem lateral (bananeiras e copas)
  s += `<g filter="url(#${p}pinc)">`;
  for (let i = 0; i < 22; i++) s += folha(r(-80, 260), r(140, 900), r(260, 420), r(50, 80), r(-60, 40), pick(['#1e3016', '#263a1a', '#1a2812']), '#4a6a2a');
  for (let i = 0; i < 22; i++) s += folha(r(1680, 1990), r(160, 900), -r(260, 420), r(50, 80), r(-40, 60), pick(['#1e3016', '#263a1a', '#1a2812']), '#4a6a2a');
  s += `</g>`;
  // o cacaueiro
  s += `<g filter="url(#${p}pinc)">
    <path d="M 900 1080 C 910 960 905 860 918 760 C 926 690 930 620 950 560 L 990 560 C 1000 640 1000 700 1004 770 C 1010 870 1020 960 1040 1080 Z" fill="url(#${p}tronco)"/>
    <path d="M 955 600 C 880 520 800 470 700 440" stroke="#4a3220" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M 985 590 C 1060 520 1160 480 1260 460" stroke="#4a3220" stroke-width="28" fill="none" stroke-linecap="round"/>
    <path d="M 970 580 C 960 500 975 440 990 380" stroke="#4a3220" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M 760 455 C 700 400 660 380 600 380" stroke="#4a3220" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M 1180 470 C 1250 420 1310 410 1370 410" stroke="#4a3220" stroke-width="14" fill="none" stroke-linecap="round"/>
    ${pinceladas(120, [905, 600, 1035, 1080], ['#a07a52', '#2a1a0e', '#7a5a3c', '#c49a6a'], { w: [8, 26], h: [3, 8], rot: [70, 110], op: [0.25, 0.6] })}
  </g>
  <g filter="url(#${p}pinc)">`;
  // copa: folhas grandes em leque, deixando o céu de cima livre
  const copa = [[700, 420], [600, 390], [800, 470], [990, 380], [1260, 455], [1370, 410], [1120, 470], [880, 430], [1060, 420], [540, 440], [1440, 440]];
  for (const [cx, cy] of copa) {
    for (let k = 0; k < 9; k++) {
      s += folha(cx + r(-30, 30), cy + r(-20, 30), r(150, 240), r(36, 56), r(-170, 10), pick(['#1f3317', '#2a4220', '#25391b', '#30482a']), pick(['#5d7a36', '#6e8a3e', '#8a9a4a']));
    }
  }
  s += `</g>`;
  // frutos no tronco e nos galhos
  s += `<g filter="url(#${p}pincfino)">
    ${fruto(p, 875, 700, 150, 72, 75, 'A')}
    ${fruto(p, 1050, 760, 160, 76, 100, 'L')}
    ${fruto(p, 890, 860, 150, 70, 80, 'V')}
    ${fruto(p, 1065, 905, 140, 66, 95, 'A')}
    ${fruto(p, 860, 965, 130, 62, 70, 'G')}
    ${fruto(p, 760, 540, 120, 56, 85, 'L')}
    ${fruto(p, 1200, 560, 125, 58, 92, 'A')}
    ${fruto(p, 1040, 640, 110, 52, 105, 'V')}
  </g>`;
  // folhas caídas no chão
  s += `<g filter="url(#${p}pinc)" opacity=".9">`;
  for (let i = 0; i < 30; i++) s += folha(r(0, W), r(980, 1075), r(60, 120), r(14, 24), r(-30, 30), pick(['#5a3a1a', '#7a4e22', '#3e2a14']), '#a0703a');
  s += `</g>`;
  return s + acabamento(p);
}

// ---------- 2 · a colheita ----------
function cenaColheita(p) {
  semente = 23;
  let s = `
  <radialGradient id="${p}fundo" cx="45%" cy="35%" r="80%">
    <stop offset="0" stop-color="#5a4a2a"/><stop offset=".5" stop-color="#2a2012"/><stop offset="1" stop-color="#0e0906"/>
  </radialGradient>
  <linearGradient id="${p}mesa" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a3018"/><stop offset="1" stop-color="#1a0f08"/>
  </linearGradient>
  <linearGradient id="${p}interior" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f6efe0"/><stop offset="1" stop-color="#c9b89a"/>
  </linearGradient>
  <linearGradient id="${p}lamina" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d8d4cc"/><stop offset=".5" stop-color="#8a8680"/><stop offset="1" stop-color="#3a3834"/>
  </linearGradient>
  <rect width="${W}" height="${H}" fill="url(#${p}fundo)"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(300, [0, 0, W, 620], ['#2f3a1c', '#46522a', '#6a6a3a', '#22200f', '#8a7a46'], { w: [40, 140], h: [10, 30], op: [0.08, 0.25] })}
  </g>
  <g filter="url(#${p}suave)" opacity=".35">`;
  for (let i = 0; i < 22; i++) s += `<circle cx="${f(r(0, W))}" cy="${f(r(40, 520))}" r="${f(r(20, 60))}" fill="${pick(['#e9c47a', '#c9a04a', '#f2d896'])}" opacity="${f(r(0.3, 0.8))}"/>`;
  s += `</g>
  <g filter="url(#${p}pinc)">
    <path d="M0 600 L ${W} 560 L ${W} ${H} L 0 ${H} Z" fill="url(#${p}mesa)"/>
    ${pinceladas(260, [0, 580, W, H], ['#5a3a1e', '#2a180c', '#7a5230', '#3a2412'], { w: [80, 260], h: [3, 9], rot: [-3, 3], op: [0.2, 0.5] })}
  </g>
  <!-- cesto ao fundo -->
  <g filter="url(#${p}pinc)">
    <path d="M 1230 330 L 1720 330 L 1660 660 L 1290 660 Z" fill="#6a4a24"/>
    ${(() => { let t = ''; for (let y = 345; y < 660; y += 22) t += `<path d="M ${f(1230 + (y - 330) * 0.18)} ${y} L ${f(1720 - (y - 330) * 0.18)} ${y}" stroke="#3a2610" stroke-width="7" opacity=".7"/>`; for (let x = 1250; x < 1710; x += 30) t += `<path d="M ${x} 330 L ${f(x + (1475 - x) * 0.12)} 660" stroke="#9a7440" stroke-width="5" opacity=".5"/>`; return t; })()}
    <ellipse cx="1475" cy="330" rx="245" ry="38" fill="#2a1a0a"/>
  </g>
  <g filter="url(#${p}pincfino)">
    ${fruto(p, 1360, 300, 190, 92, -12, 'A')}
    ${fruto(p, 1560, 290, 200, 96, 18, 'L')}
    ${fruto(p, 1460, 250, 180, 88, -4, 'A')}
    ${fruto(p, 1640, 330, 170, 84, 40, 'V')}
  </g>
  <!-- o fruto aberto -->
  <g filter="url(#${p}pincfino)">
    <g transform="translate(820 600) rotate(-8)">
      <path d="M -330 0 C -300 -150 260 -160 340 -10 C 260 150 -300 150 -330 0 Z" fill="url(#${p}podA)"/>
      <path d="M -300 0 C -270 -112 230 -122 304 -8 C 230 112 -270 112 -300 0 Z" fill="#e8d2a6"/>
      <path d="M -286 0 C -258 -98 218 -106 288 -8 C 218 96 -258 98 -286 0 Z" fill="url(#${p}interior)"/>
      ${(() => { let t = ''; for (let row = -1; row <= 1; row++) for (let c = 0; c < 9; c++) { const x = -230 + c * 55, y = row * 52 + Math.sin(c) * 4; const sc = 1 - Math.abs(x) / 520; t += `<g transform="translate(${f(x)} ${f(y * sc)})"><ellipse rx="${f(30 * sc + 6)}" ry="${f(22 * sc + 4)}" fill="#fbf7ee"/><ellipse rx="${f(26 * sc + 4)}" ry="${f(18 * sc + 3)}" fill="#efe4d0"/><ellipse cx="-6" cy="-6" rx="${f(10 * sc + 2)}" ry="${f(5 * sc + 2)}" fill="#fff" opacity=".8"/></g>`; } return t; })()}
    </g>
    <g transform="translate(1180 760) rotate(14)">
      <path d="M -260 0 C -230 -120 200 -128 270 -6 C 200 116 -230 116 -260 0 Z" fill="url(#${p}podA)"/>
      <path d="M -236 0 C -210 -88 180 -96 244 -6 C 180 88 -210 88 -236 0 Z" fill="#d9c08e"/>
      <path d="M -220 0 C -196 -74 164 -80 228 -6 C 164 72 -196 74 -220 0 Z" fill="#f2e8d4"/>
      ${pinceladas(60, [-200, -50, 200, 50], ['#fff', '#e8dcc4', '#fbf3e4'], { w: [20, 50], h: [12, 24], op: [0.4, 0.8] })}
    </g>
  </g>
  <!-- facão -->
  <g filter="url(#${p}pincfino)" transform="translate(300 900) rotate(-6)">
    <path d="M 0 0 L 620 -30 C 700 -34 740 -10 720 18 L 0 38 Z" fill="url(#${p}lamina)"/>
    <path d="M 0 2 L 600 -26" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
    <rect x="-200" y="-6" width="210" height="52" rx="14" fill="#3a2210"/>
    <rect x="-190" y="2" width="190" height="10" rx="5" fill="#6a4426" opacity=".7"/>
  </g>
  <g filter="url(#${p}pincfino)">
    ${semente_(560, 830, 22, 20, '#efe4d0')}${semente_(610, 850, 20, -30, '#f6efe0')}${semente_(1500, 900, 22, 40, '#efe4d0')}
  </g>
  <rect y="760" width="${W}" height="320" fill="url(#${p}pe)" opacity=".25"/>`;
  return s + acabamento(p);
}

// ---------- 3 · a secagem ----------
function cenaSecagem(p) {
  semente = 37;
  let s = `
  <linearGradient id="${p}ceu" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6a8aa0"/><stop offset=".6" stop-color="#e8c89a"/><stop offset="1" stop-color="#f4dcae"/>
  </linearGradient>
  <linearGradient id="${p}tabua" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9a7448"/><stop offset="1" stop-color="#4a3018"/>
  </linearGradient>
  <linearGradient id="${p}parede" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2a1a0e"/><stop offset=".15" stop-color="#140c06"/><stop offset="1" stop-color="#0a0604"/>
  </linearGradient>
  <rect width="${W}" height="${H}" fill="url(#${p}ceu)"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(260, [0, 0, 1300, 420], ['#8aa4b4', '#f0d8b0', '#d8b48a', '#fff0d0'], { w: [50, 180], h: [10, 30], rot: [-6, 6], op: [0.08, 0.25] })}
  </g>
  <g filter="url(#${p}longe)">`;
  for (let i = 0; i < 24; i++) s += `<circle cx="${f(r(-50, 1350))}" cy="${f(r(360, 430))}" r="${f(r(50, 120))}" fill="${pick(['#5a6a42', '#4a5a36', '#6a7448'])}"/>`;
  s += `<rect y="420" width="1400" height="80" fill="#5a6038"/></g>
  <!-- a barcaça de secagem em perspectiva -->
  <g filter="url(#${p}pinc)">
    <path d="M -100 520 L 1260 470 L 1500 1080 L -100 1080 Z" fill="url(#${p}tabua)"/>
    ${(() => { let t = ''; for (let i = 0; i < 18; i++) { const a = i / 18; t += `<path d="M ${f(-100 + a * 0)} ${f(520 + a * 560)} L ${f(1260 + a * 240)} ${f(470 + a * 610)}" stroke="#2a1a0c" stroke-width="${f(2 + a * 6)}" opacity=".4"/>`; } return t; })()}
    <path d="M -100 512 L 1262 462" stroke="#c49a62" stroke-width="10"/>
  </g>
  <g filter="url(#${p}pincfino)">`;
  // amêndoas espalhadas, maiores perto
  for (let i = 0; i < 1500; i++) {
    const a = Math.pow(rnd(), 0.8);
    const y = 530 + a * 540;
    const xmax = 1260 + (y - 470) * 0.39;
    const x = r(-80, xmax - 30);
    const sz = 5 + a * 20;
    s += semente_(x, y, sz, r(0, 180), pick(['#5a3420', '#6e4228', '#4a2a18', '#7a4a2c', '#3e2212']));
  }
  s += `</g>
  <!-- rodo de madeira -->
  <g filter="url(#${p}pinc)">
    <path d="M 640 760 L 900 1080" stroke="#6a4a2a" stroke-width="22" stroke-linecap="round"/>
    <path d="M 520 760 L 760 740" stroke="#4a3018" stroke-width="34" stroke-linecap="round"/>
  </g>
  <!-- a parede escura do galpão, à direita -->
  <g filter="url(#${p}pinc)">
    <path d="M 1340 0 L ${W} 0 L ${W} ${H} L 1560 ${H} L 1380 520 Z" fill="url(#${p}parede)"/>
    ${pinceladas(160, [1450, 0, W, H], ['#1e1208', '#2a180c', '#0e0804'], { w: [10, 30], h: [60, 200], rot: [-4, 4], op: [0.3, 0.6] })}
  </g>
  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffd99a" opacity=".06"/>`;
  return s + acabamento(p);
}

// ---------- 4 · a torra ----------
function cenaTorra(p) {
  semente = 41;
  let s = `
  <radialGradient id="${p}fogo" cx="50%" cy="78%" r="55%">
    <stop offset="0" stop-color="#ffcf7a"/><stop offset=".2" stop-color="#e2762a"/><stop offset=".5" stop-color="#5a1e0a"/><stop offset="1" stop-color="#0a0503"/>
  </radialGradient>
  <linearGradient id="${p}ferro" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a423c"/><stop offset=".5" stop-color="#1e1a17"/><stop offset="1" stop-color="#d27a3a"/>
  </linearGradient>
  <radialGradient id="${p}tacho" cx="50%" cy="40%" r="60%">
    <stop offset="0" stop-color="#6a3a1e"/><stop offset="1" stop-color="#1e0e06"/>
  </radialGradient>
  <rect width="${W}" height="${H}" fill="url(#${p}fogo)"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(260, [0, 0, W, 700], ['#1a0c06', '#2a140a', '#3a1c0e', '#0c0604'], { w: [80, 240], h: [20, 60], op: [0.2, 0.5] })}
  </g>
  <!-- fumaça -->
  <g filter="url(#${p}suave)" opacity=".5">`;
  for (let i = 0; i < 30; i++) { const y = r(80, 520); s += `<ellipse cx="${f(960 + Math.sin(y / 70) * 120 + r(-120, 120))}" cy="${f(y)}" rx="${f(r(60, 160))}" ry="${f(r(30, 70))}" fill="${pick(['#8a6a5a', '#6a5048', '#a08070'])}" opacity="${f(r(0.15, 0.4))}"/>`; }
  s += `</g>
  <!-- chamas -->
  <g filter="url(#${p}pinc)">`;
  for (let i = 0; i < 40; i++) { const x = r(560, 1360); const hh = r(80, 220); s += `<path d="M ${f(x - 30)} 1000 C ${f(x - 20)} ${f(1000 - hh * 0.6)} ${f(x + 10)} ${f(1000 - hh * 0.7)} ${f(x + r(-10, 10))} ${f(1000 - hh)} C ${f(x + 20)} ${f(1000 - hh * 0.6)} ${f(x + 30)} ${f(1000 - hh * 0.4)} ${f(x + 30)} 1000 Z" fill="${pick(['#ffb648', '#ff8a2a', '#ffd88a', '#e2561a'])}" opacity="${f(r(0.5, 0.9))}"/>`; }
  s += `<rect x="520" y="990" width="880" height="90" fill="#140804"/>
    ${pinceladas(80, [540, 995, 1380, 1075], ['#ff7a2a', '#c43a10', '#3a1006'], { w: [20, 60], h: [8, 16], op: [0.4, 0.9] })}
  </g>
  <!-- o tacho de ferro com as amêndoas -->
  <g filter="url(#${p}pinc)">
    <path d="M 480 560 C 520 880 1400 880 1440 560 Z" fill="url(#${p}ferro)"/>
    <ellipse cx="960" cy="560" rx="480" ry="110" fill="#2a2420"/>
    <ellipse cx="960" cy="566" rx="450" ry="96" fill="url(#${p}tacho)"/>
    <path d="M 470 560 C 470 520 1450 520 1450 560" stroke="#7a6a5a" stroke-width="8" fill="none" opacity=".6"/>
  </g>
  <g filter="url(#${p}pincfino)">`;
  for (let i = 0; i < 520; i++) { const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()); const x = 960 + Math.cos(a) * rr * 430, y = 570 + Math.sin(a) * rr * 86; s += semente_(x, y, 9 + (y - 480) * 0.06, r(0, 180), pick(['#3a1c0c', '#4a2410', '#5a2e16', '#2a1206', '#6a3a1c'])); }
  s += `</g>
  <!-- a pá de madeira -->
  <g filter="url(#${p}pinc)">
    <path d="M 1120 560 L 1500 140" stroke="#5a3a1e" stroke-width="26" stroke-linecap="round"/>
    <ellipse cx="1110" cy="570" rx="70" ry="26" fill="#6a4426" transform="rotate(-40 1110 570)"/>
  </g>
  <ellipse cx="960" cy="600" rx="520" ry="160" fill="#ff9a4a" opacity=".07" filter="url(#${p}suave)"/>
  <rect y="800" width="${W}" height="280" fill="url(#${p}pe)" opacity=".3"/>`;
  return s + acabamento(p);
}

// ---------- 5 · a temperagem na pedra ----------
function cenaTemperagem(p) {
  semente = 53;
  let s = `
  <linearGradient id="${p}marmore" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e8e2d8"/><stop offset=".5" stop-color="#b8b0a4"/><stop offset="1" stop-color="#6a645c"/>
  </linearGradient>
  <linearGradient id="${p}choco" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7a4a2a"/><stop offset=".4" stop-color="#3e1e0e"/><stop offset=".7" stop-color="#5a3018"/><stop offset="1" stop-color="#22100a"/>
  </linearGradient>
  <radialGradient id="${p}luz" cx="72%" cy="20%" r="70%">
    <stop offset="0" stop-color="#ffe2b0" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <rect width="${W}" height="${H}" fill="#0c0705"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(200, [0, 0, 900, H], ['#1a0e08', '#140a06', '#24140a'], { w: [60, 200], h: [20, 60], op: [0.3, 0.6] })}
    <!-- bancada de mármore em perspectiva -->
    <path d="M 760 420 L 2000 360 L 2000 1080 L 520 1080 Z" fill="url(#${p}marmore)"/>
    ${(() => { let t = ''; for (let i = 0; i < 14; i++) { let x = r(800, 1900), y = r(420, 1060); let d = `M ${f(x)} ${f(y)}`; for (let k = 0; k < 6; k++) { x += r(-80, 120); y += r(-30, 60); d += ` L ${f(x)} ${f(y)}`; } t += `<path d="${d}" stroke="#7a7268" stroke-width="${f(r(1, 4))}" fill="none" opacity=".5"/>`; } return t; })()}
  </g>
  <!-- o chocolate espalhado em ondas -->
  <g filter="url(#${p}pinc)">
    <path d="M 900 640 C 1000 520 1300 500 1500 540 C 1700 580 1820 700 1760 840 C 1700 960 1400 1000 1160 960 C 940 920 820 760 900 640 Z" fill="url(#${p}choco)"/>
    ${(() => { let t = ''; for (let i = 0; i < 9; i++) { const y = 600 + i * 40; t += `<path d="M ${f(960 + i * 6)} ${y} C ${f(1150 + r(-40, 40))} ${f(y - 60)} ${f(1450 + r(-40, 40))} ${f(y + 50)} ${f(1720 - i * 10)} ${f(y - 10)}" stroke="#a06a42" stroke-width="${f(r(3, 7))}" fill="none" opacity="${f(r(0.3, 0.6))}" stroke-linecap="round"/>`; } return t; })()}
    <path d="M 1020 620 C 1200 560 1420 570 1600 620" stroke="#f0c9a0" stroke-width="10" fill="none" opacity=".55" stroke-linecap="round"/>
  </g>
  <!-- espátula -->
  <g filter="url(#${p}pincfino)" transform="translate(1260 700) rotate(-18)">
    <path d="M 0 0 L 260 -12 L 270 28 L 0 40 Z" fill="#cfcac2"/>
    <path d="M 4 4 L 256 -6" stroke="#fff" stroke-width="3" opacity=".7"/>
    <rect x="270" y="-6" width="320" height="40" rx="18" fill="#3a2210"/>
  </g>
  <!-- tigela de chocolate derretido -->
  <g filter="url(#${p}pinc)">
    <path d="M 1500 300 C 1500 470 1880 470 1880 300 Z" fill="#c9c2b8"/>
    <ellipse cx="1690" cy="300" rx="190" ry="48" fill="#e8e2d8"/>
    <ellipse cx="1690" cy="304" rx="170" ry="38" fill="url(#${p}choco)"/>
    <ellipse cx="1650" cy="294" rx="70" ry="10" fill="#f0c9a0" opacity=".5"/>
  </g>
  <!-- barras na bancada -->
  <g filter="url(#${p}pincfino)">
    ${(() => { let t = ''; for (let i = 0; i < 3; i++) { const x = 820 + i * 40, y = 880 + i * 46; t += `<g transform="translate(${x} ${y}) rotate(-6)"><rect width="300" height="120" rx="8" fill="#3a1c0c"/>${[0, 1, 2, 3].map((c) => [0, 1].map((rr) => `<rect x="${12 + c * 72}" y="${12 + rr * 52}" width="62" height="44" rx="5" fill="#4e2814" stroke="#6a3a1e" stroke-width="3"/>`).join('')).join('')}</g>`; } return t; })()}
  </g>
  <rect width="${W}" height="${H}" fill="url(#${p}luz)"/>`;
  return s + acabamento(p);
}

// ---------- 6 · a natureza-morta dos chocolates ----------
function cenaBombons(p) {
  semente = 67;
  let s = `
  <radialGradient id="${p}cortina" cx="40%" cy="30%" r="80%">
    <stop offset="0" stop-color="#3a2216"/><stop offset=".6" stop-color="#1a0e08"/><stop offset="1" stop-color="#080403"/>
  </radialGradient>
  <linearGradient id="${p}mesa" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a2416"/><stop offset="1" stop-color="#100804"/>
  </linearGradient>
  <linearGradient id="${p}caixa" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7a2a22"/><stop offset="1" stop-color="#3a0e0c"/>
  </linearGradient>
  <linearGradient id="${p}barra" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6a3a1e"/><stop offset="1" stop-color="#241008"/>
  </linearGradient>
  <rect width="${W}" height="${H}" fill="url(#${p}cortina)"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(160, [0, 0, W, 600], ['#2a160c', '#3e2214', '#140a06'], { w: [10, 40], h: [120, 360], rot: [-6, 6], op: [0.25, 0.5] })}
    <path d="M 0 610 L ${W} 590 L ${W} ${H} L 0 ${H} Z" fill="url(#${p}mesa)"/>
    ${pinceladas(160, [0, 600, W, H], ['#4a2e1a', '#2a180c', '#5a3820'], { w: [100, 300], h: [3, 8], rot: [-2, 2], op: [0.2, 0.45] })}
  </g>
  <!-- caixa aberta de bombons, no centro -->
  <g filter="url(#${p}pincfino)">
    <path d="M 700 330 L 1220 330 L 1250 360 L 670 360 Z" fill="#5a1e18"/>
    <path d="M 660 560 L 1260 560 L 1300 760 L 620 760 Z" fill="url(#${p}caixa)"/>
    <path d="M 680 570 L 1240 570 L 1272 742 L 648 742 Z" fill="#2a0c0a"/>
    <path d="M 670 360 L 1250 360 L 1260 560 L 660 560 Z" fill="#4a1612"/>
    <path d="M 700 380 L 1220 380" stroke="#c99a5a" stroke-width="3" opacity=".6"/>
    ${(() => { let t = ''; const tipos = ['', 'L', 'B', '', 'L', '']; for (let row = 0; row < 3; row++) for (let c = 0; c < 6; c++) { const y = 610 + row * 56; const x = 714 + c * 98 - row * 10 + c * row * 3.5; t += bombom(p, x, y, 26 + row * 1.5, tipos[(c + row * 2) % tipos.length]); } return t; })()}
  </g>
  <!-- pilha de barras, à esquerda -->
  <g filter="url(#${p}pincfino)">
    ${(() => { let t = ''; for (let i = 0; i < 4; i++) { const y = 700 - i * 34; t += `<g transform="translate(${260 + i * 6} ${y}) rotate(${-2 + i})"><rect width="340" height="44" rx="6" fill="url(#${p}barra)"/><rect y="0" width="340" height="10" rx="4" fill="#8a5a36" opacity=".6"/>${[0, 1, 2, 3, 4].map((c) => `<rect x="${10 + c * 66}" y="14" width="56" height="22" rx="4" fill="#4a2410" stroke="#7a4a2a" stroke-width="2"/>`).join('')}</g>`; } return t; })()}
    <g transform="translate(240 760) rotate(-8)"><rect width="300" height="110" rx="6" fill="#d9c49a"/><rect x="200" width="100" height="110" fill="url(#${p}barra)"/><text/></g>
  </g>
  <!-- caixa coração, à direita -->
  <g filter="url(#${p}pincfino)" transform="translate(1530 700)">
    <path d="M 0 90 C -250 -40 -180 -230 0 -130 C 180 -230 250 -40 0 90 Z" fill="#7a2a22"/>
    <path d="M 0 66 C -210 -40 -150 -200 0 -110 C 150 -200 210 -40 0 66 Z" fill="#2a0c0a"/>
    ${bombom(p, -80, -80, 30, 'L')}${bombom(p, 0, -50, 30)}${bombom(p, 80, -80, 30, 'B')}${bombom(p, -40, 0, 30)}${bombom(p, 40, 0, 30, 'L')}
  </g>
  <!-- língua de gato em leque e amêndoas soltas -->
  <g filter="url(#${p}pincfino)">
    ${(() => { let t = ''; for (let i = 0; i < 7; i++) t += `<g transform="translate(1180 900) rotate(${-40 + i * 13})"><rect x="0" y="-11" width="220" height="22" rx="11" fill="${i % 2 ? '#e9d8bc' : '#4a2410'}"/><rect x="10" y="-8" width="200" height="5" rx="3" fill="#fff" opacity=".2"/></g>`; return t; })()}
    ${semente_(560, 930, 22, 30)}${semente_(620, 960, 20, -20)}${semente_(500, 980, 21, 70)}${semente_(1450, 1000, 22, 10)}
    ${fruto(p, 860, 960, 230, 110, -10, 'L')}
  </g>
  <rect y="820" width="${W}" height="260" fill="url(#${p}pe)" opacity=".35"/>
  <radialGradient id="${p}foco" cx="35%" cy="25%" r="60%"><stop offset="0" stop-color="#ffd8a0" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <rect width="${W}" height="${H}" fill="url(#${p}foco)"/>`;
  return s + acabamento(p);
}

// ---------- 7 · a cafeteria ----------
function cenaCafeteria(p) {
  semente = 79;
  let s = `
  <linearGradient id="${p}janela" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e8b878"/><stop offset=".6" stop-color="#f6d8a4"/><stop offset="1" stop-color="#c88a4a"/>
  </linearGradient>
  <linearGradient id="${p}mesa" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#2a160a"/>
  </linearGradient>
  <radialGradient id="${p}cafe" cx="50%" cy="45%" r="55%">
    <stop offset="0" stop-color="#f2dcc0"/><stop offset=".45" stop-color="#c89a6a"/><stop offset=".8" stop-color="#7a4a26"/><stop offset="1" stop-color="#4a2a14"/>
  </radialGradient>
  <linearGradient id="${p}xicara" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#bdb2a4"/><stop offset=".4" stop-color="#f6f0e6"/><stop offset="1" stop-color="#9a8e80"/>
  </linearGradient>
  <linearGradient id="${p}bolo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a1a0c"/><stop offset="1" stop-color="#1e0c06"/>
  </linearGradient>
  <rect width="${W}" height="${H}" fill="#1a0e08"/>
  <!-- janela com a tarde lá fora -->
  <g filter="url(#${p}pinc)">
    <rect x="120" y="0" width="1680" height="560" fill="url(#${p}janela)"/>
  </g>
  <g filter="url(#${p}suave)">`;
  for (let i = 0; i < 40; i++) s += `<circle cx="${f(r(120, 1800))}" cy="${f(r(20, 540))}" r="${f(r(18, 70))}" fill="${pick(['#fff4d8', '#ffe0a8', '#f6c27a', '#7a8a4a', '#5a6a3a'])}" opacity="${f(r(0.25, 0.7))}"/>`;
  s += `</g>
  <g filter="url(#${p}pinc)">
    <rect x="100" y="0" width="40" height="580" fill="#2a1a0e"/><rect x="940" y="0" width="34" height="580" fill="#2a1a0e"/><rect x="1780" y="0" width="40" height="580" fill="#2a1a0e"/>
    <rect x="100" y="270" width="1720" height="26" fill="#2a1a0e"/>
    <rect x="0" y="0" width="100" height="${H}" fill="#140a06"/><rect x="1820" y="0" width="100" height="${H}" fill="#140a06"/>
    <!-- a mesa -->
    <path d="M -50 560 L 1970 560 L 1970 ${H} L -50 ${H} Z" fill="url(#${p}mesa)"/>
    ${pinceladas(220, [0, 565, W, H], ['#a0703e', '#5a3418', '#c4925a', '#3a200e'], { w: [120, 360], h: [3, 8], rot: [-1.5, 1.5], op: [0.2, 0.45] })}
    <path d="M -50 560 L 1970 560" stroke="#c99a62" stroke-width="5" opacity=".6"/>
  </g>
  <!-- cappuccino no centro -->
  <g filter="url(#${p}pincfino)">
    <ellipse cx="960" cy="800" rx="260" ry="70" fill="#000" opacity=".35"/>
    <ellipse cx="960" cy="780" rx="250" ry="68" fill="url(#${p}xicara)"/>
    <ellipse cx="960" cy="772" rx="200" ry="50" fill="#e8e0d4"/>
    <path d="M 800 620 C 800 760 1120 760 1120 620 Z" fill="url(#${p}xicara)"/>
    <path d="M 1118 650 C 1200 640 1200 720 1110 716" stroke="#d8cfc2" stroke-width="20" fill="none"/>
    <ellipse cx="960" cy="620" rx="160" ry="44" fill="#f2ece2"/>
    <ellipse cx="960" cy="624" rx="146" ry="38" fill="url(#${p}cafe)"/>
    <path d="M 960 648 C 920 620 910 598 936 594 C 950 592 958 602 960 608 C 962 602 970 592 984 594 C 1010 598 1000 620 960 648 Z" fill="#fbf2e2" opacity=".95"/>
    <path d="M 880 640 L 1040 640" stroke="#fbf2e2" stroke-width="4" opacity=".0"/>
  </g>
  <!-- vapor -->
  <g filter="url(#${p}suave)" opacity=".5">
    <path d="M 930 560 C 900 500 980 460 940 380" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round" opacity=".35"/>
    <path d="M 990 560 C 1020 500 950 450 1000 360" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" opacity=".28"/>
  </g>
  <!-- fatia de bolo de chocolate, à esquerda -->
  <g filter="url(#${p}pincfino)">
    <ellipse cx="460" cy="820" rx="250" ry="66" fill="#000" opacity=".35"/>
    <ellipse cx="460" cy="800" rx="240" ry="62" fill="#efe8dc"/>
    <path d="M 320 790 L 600 760 L 520 640 L 300 690 Z" fill="url(#${p}bolo)"/>
    <path d="M 300 690 L 520 640 L 600 760 L 590 730 Z" fill="#5a2e16"/>
    <path d="M 304 720 L 330 790 M 300 700 L 590 740" stroke="#7a4a26" stroke-width="10" opacity=".8"/>
    <path d="M 300 690 L 520 640 L 600 760" stroke="#2a1006" stroke-width="16" fill="none" stroke-linejoin="round"/>
    <path d="M 310 684 L 520 636" stroke="#8a5a36" stroke-width="5" opacity=".7"/>
    <circle cx="440" cy="650" r="14" fill="#b8243a"/>
  </g>
  <!-- brownie com sorvete, à direita -->
  <g filter="url(#${p}pincfino)">
    <ellipse cx="1480" cy="830" rx="240" ry="64" fill="#000" opacity=".35"/>
    <ellipse cx="1480" cy="810" rx="230" ry="60" fill="#1e1410"/>
    <path d="M 1370 800 L 1590 800 L 1580 720 L 1380 720 Z" fill="#3a1a0c"/>
    <path d="M 1380 720 L 1580 720 L 1560 700 L 1400 700 Z" fill="#5a2e16"/>
    <circle cx="1480" cy="672" r="64" fill="#f2e6d0"/>
    <circle cx="1460" cy="652" r="22" fill="#fff" opacity=".7"/>
    <path d="M 1430 690 C 1440 740 1470 700 1490 760 C 1500 720 1520 740 1530 700" stroke="#3a1a0c" stroke-width="12" fill="none" stroke-linecap="round"/>
  </g>
  <!-- pão de queijo -->
  <g filter="url(#${p}pincfino)">
    <ellipse cx="1180" cy="980" rx="170" ry="44" fill="#d8cfc2"/>
    ${[[1120, 960], [1190, 950], [1250, 970], [1160, 990], [1230, 1000]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="44" ry="32" fill="#d8a04a"/><ellipse cx="-10" cy="-12" rx="22" ry="10" fill="#f6d28a" opacity=".7"/></g>`).join('')}
  </g>
  <rect y="860" width="${W}" height="220" fill="url(#${p}pe)" opacity=".35"/>`;
  return s + acabamento(p);
}

// ---------- 0 e 8 · a galeria ----------
// interior da moldura: o quadro de dentro é a cena seguinte (ou anterior), inteira
function galeria(p, { w, h, quadro, interno, publico }) {
  semente = 97;
  const [qx, qy, qw, qh] = quadro;
  const borda = Math.round(qw * 0.045);
  let s = `
  <radialGradient id="${p}parede" cx="${f(((qx + qw / 2) / w) * 100)}%" cy="${f(((qy + qh / 2) / h) * 100)}%" r="70%">
    <stop offset="0" stop-color="#3a2416"/><stop offset=".35" stop-color="#1c110a"/><stop offset="1" stop-color="#090504"/>
  </radialGradient>
  <radialGradient id="${p}spot" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffd9a0" stop-opacity=".28"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
  </radialGradient>
  <rect width="${w}" height="${h}" fill="url(#${p}parede)"/>
  <g filter="url(#${p}pinc)">
    ${pinceladas(Math.round((w * h) / 9000), [0, 0, w, h], ['#24160c', '#140c06', '#2e1c10', '#0c0604'], { w: [40, 160], h: [14, 40], op: [0.1, 0.3] })}
  </g>
  <ellipse cx="${qx + qw / 2}" cy="${qy + qh / 2}" rx="${qw * 0.95}" ry="${qh * 1.15}" fill="url(#${p}spot)"/>
  <!-- moldura dourada -->
  <rect x="${qx - borda + 14}" y="${qy - borda + 22}" width="${qw + borda * 2}" height="${qh + borda * 2}" fill="#000" opacity=".55" filter="url(#${p}suave)"/>
  <g filter="url(#${p}pincfino)">
    <rect x="${qx - borda}" y="${qy - borda}" width="${qw + borda * 2}" height="${qh + borda * 2}" fill="url(#${p}ouro)"/>
    <rect x="${qx - borda * 0.62}" y="${qy - borda * 0.62}" width="${qw + borda * 1.24}" height="${qh + borda * 1.24}" fill="none" stroke="#5a3a14" stroke-width="${f(borda * 0.12)}" opacity=".6"/>
    <rect x="${qx - borda * 0.3}" y="${qy - borda * 0.3}" width="${qw + borda * 0.6}" height="${qh + borda * 0.6}" fill="url(#${p}ouroInt)"/>
  </g>
  <svg x="${qx}" y="${qy}" width="${qw}" height="${qh}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs(p + 'i')}</defs>${interno(p + 'i')}</svg>
  <rect x="${qx}" y="${qy}" width="${qw}" height="${qh}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="6"/>`;
  // o público de costas
  const [py, n] = publico;
  s += `<g filter="url(#${p}pinc)">`;
  for (let fila = 0; fila < 2; fila++) {
    const base = py + fila * (h - py) * 0.42;
    const k = n + fila * 2;
    for (let i = 0; i < k; i++) {
      const x = ((i + 0.5 + r(-0.25, 0.25)) / k) * w;
      const esc = (h / 1080) * (fila ? 1.25 : 1) * r(0.88, 1.08) * (w < h ? 1.05 : 1);
      const cor = fila ? '#050302' : '#0a0604';
      s += `<g transform="translate(${f(x)} ${f(base)}) scale(${f(esc * 100) / 100})">
        <path d="M -150 300 C -150 120 -110 70 -46 54 L 46 54 C 110 70 150 120 150 300 Z" fill="${cor}"/>
        <ellipse cx="0" cy="0" rx="52" ry="64" fill="${cor}"/>
        <path d="M -42 -40 C -20 -64 22 -64 42 -40" stroke="#c4925a" stroke-opacity="${fila ? 0.12 : 0.22}" stroke-width="5" fill="none"/>
        <path d="M -120 100 C -80 70 80 70 120 100" stroke="#c4925a" stroke-opacity="${fila ? 0.08 : 0.15}" stroke-width="5" fill="none"/>
      </g>`;
    }
  }
  s += `</g>`;
  return s;
}

function acabamentoTam(p, w, h) {
  return `<rect width="${w}" height="${h}" filter="url(#${p}tela)" opacity=".45"/><rect width="${w}" height="${h}" filter="url(#${p}grao)"/>`;
}

// ---------- montagem ----------
// quadro = [x, y, largura, altura] do interior da moldura, em 16:9; o site lê o mesmo número em src/js/cenas.js
export const QUADROS = {
  galeria: { deitada: [700, 200, 760, 427.5], empe: [150, 620, 780, 438.75] },
  fecho: { deitada: [700, 200, 760, 427.5], empe: [140, 600, 800, 450] },
};

const cenas = [
  ['01-cacaueiro', cenaCacaueiro],
  ['02-colheita', cenaColheita],
  ['03-secagem', cenaSecagem],
  ['04-torra', cenaTorra],
  ['05-temperagem', cenaTemperagem],
  ['06-chocolates', cenaBombons],
  ['07-cafeteria', cenaCafeteria],
];

async function grava(nome, codigo, w, h) {
  if (process.env.SVG) writeFileSync(`${OUT}/${nome}.svg`, codigo);
  await sharp(Buffer.from(codigo), { density: 72 * ESCALA, limitInputPixels: false })
    .resize(Math.round(w * ESCALA), Math.round(h * ESCALA))
    .webp({ quality: 80, effort: 5 })
    .toFile(`${OUT}/${nome}.webp`);
  console.log('  ', nome);
}

const so = process.argv[2];
for (const [nome, fn] of cenas) {
  if (so && (so.includes('retrato') || !nome.includes(so))) continue;
  await grava(nome, svg('c', fn('c') + ''), W, H);
}

const gal = (nome, q, interno, w, h, publico) => {
  if ((so === 'retrato' || so === 'fecho-retrato') && w > h) return null;
  const corpo = galeria('g', { w, h, quadro: q, interno, publico }) + acabamentoTam('g', w, h);
  return grava(nome, svg('g', corpo, w, h), w, h);
};
if (!so || so === 'retrato' || (so !== 'fecho-retrato' && 'galeria'.includes(so))) {
  await gal('00-galeria', QUADROS.galeria.deitada, cenaCacaueiro, W, H, [880, 9]);
  await gal('00-galeria-retrato', QUADROS.galeria.empe, cenaCacaueiro, 1080, 1920, [1600, 6]);
}
if (!so || so === 'retrato' || so === 'fecho-retrato' || 'fecho'.includes(so)) {
  await gal('08-fecho', QUADROS.fecho.deitada, cenaCafeteria, W, H, [880, 9]);
  await gal('08-fecho-retrato', QUADROS.fecho.empe, cenaCafeteria, 1080, 1920, [1600, 6]);
}
console.log('pronto: public/cenas/');
