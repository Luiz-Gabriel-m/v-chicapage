// Pinta os quatro produtos da vitrine (fundo transparente) em public/img/produtos/.
// Provisórios: troque por fotos reais com fundo escuro ou recortado, no mesmo nome e tamanho (800 × 800).
// Uso: node scripts/produtos.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const OUT = 'public/img/produtos';
mkdirSync(OUT, { recursive: true });
const S = 800;

const defs = `
  <filter id="pinc" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3"/>
    <feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="sombra" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
  <radialGradient id="bAo" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#b07a50"/><stop offset=".4" stop-color="#6a3c20"/><stop offset="1" stop-color="#2a1208"/></radialGradient>
  <radialGradient id="bBr" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#ecdcc0"/><stop offset="1" stop-color="#a88c66"/></radialGradient>
  <radialGradient id="bAm" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#7a4a2e"/><stop offset=".4" stop-color="#3a1c0e"/><stop offset="1" stop-color="#140804"/></radialGradient>
  <linearGradient id="caixaV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3028"/><stop offset="1" stop-color="#3e0f0c"/></linearGradient>
  <linearGradient id="caixaM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4028"/><stop offset="1" stop-color="#2a140a"/></linearGradient>
  <linearGradient id="creme" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ecdc"/><stop offset="1" stop-color="#c8b494"/></linearGradient>
  <linearGradient id="ouro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8863c"/><stop offset=".5" stop-color="#f1d28c"/><stop offset="1" stop-color="#8a5f22"/></linearGradient>
  <linearGradient id="massa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4a22"/><stop offset=".25" stop-color="#5a2c12"/><stop offset="1" stop-color="#2a1208"/></linearGradient>
  <linearGradient id="pist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6c46a"/><stop offset="1" stop-color="#6a7a2a"/></linearGradient>`;

const svg = (corpo) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><defs>${defs}</defs>${corpo}</svg>`;

const sombra = (cx, cy, rx, ry) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".55" filter="url(#sombra)"/>`;

function bombom(x, y, s, g = 'bAo', relevo = 'onda') {
  const traco = g === 'bBr' ? '#7a5a36' : '#e6c49a';
  let r = '';
  if (relevo === 'onda') r = `<path d="M ${-s * 0.62} 0 q ${s * 0.31} ${-s * 0.36} ${s * 0.62} 0 t ${s * 0.62} 0" stroke="${traco}" stroke-opacity=".6" stroke-width="${s * 0.1}" fill="none" stroke-linecap="round"/>`;
  if (relevo === 'raio') for (let k = 0; k < 8; k++) r += `<path d="M 0 0 L ${Math.cos((k * Math.PI) / 4) * s * 0.7} ${Math.sin((k * Math.PI) / 4) * s * 0.7}" stroke="${traco}" stroke-opacity=".45" stroke-width="${s * 0.08}" stroke-linecap="round"/>`;
  if (relevo === 'pontos') for (let k = 0; k < 7; k++) r += `<circle cx="${Math.cos(k) * s * 0.42}" cy="${Math.sin(k * 1.7) * s * 0.42}" r="${s * 0.09}" fill="${traco}" opacity=".55"/>`;
  return `<g transform="translate(${x} ${y})">
    <ellipse cy="${s * 0.62}" rx="${s * 1.02}" ry="${s * 0.3}" fill="#000" opacity=".5"/>
    <circle r="${s}" fill="url(#${g})"/>${r}
    <ellipse cx="${-s * 0.36}" cy="${-s * 0.46}" rx="${s * 0.3}" ry="${s * 0.13}" fill="#fff" opacity=".38" transform="rotate(-30 ${-s * 0.36} ${-s * 0.46})"/>
  </g>`;
}

// 1 · língua de gato: caixa creme aberta com as línguas em leque
function lingua() {
  let s = sombra(400, 640, 300, 50);
  s += `<g filter="url(#pinc)">
    <path d="M 150 300 L 650 300 L 690 600 L 110 600 Z" fill="url(#creme)"/>
    <path d="M 170 320 L 630 320 L 664 580 L 136 580 Z" fill="#3a1c0e"/>
    <path d="M 110 600 L 690 600 L 690 640 L 110 640 Z" fill="#b8a07a"/>
    <path d="M 150 300 L 650 300 L 610 170 L 190 170 Z" fill="#efe2cc"/>
    <path d="M 220 210 L 580 210" stroke="url(#ouro)" stroke-width="5"/>`;
  for (let i = 0; i < 9; i++) {
    const x = 196 + i * 50;
    s += `<g transform="translate(${x} 450) rotate(${-12 + i * 3})"><rect x="-20" y="-120" width="40" height="240" rx="20" fill="#4a2410"/><rect x="-14" y="-112" width="10" height="220" rx="5" fill="#9a6440" opacity=".55"/></g>`;
  }
  s += `<g transform="translate(560 600) rotate(-58)"><rect x="-22" y="-130" width="44" height="260" rx="22" fill="#5a2c14"/><rect x="-14" y="-120" width="12" height="236" rx="6" fill="#a87048" opacity=".6"/></g>
  </g>`;
  return svg(s);
}

// 2 · bombons alto relevo: caixa marrom com 16
function bombons() {
  let s = sombra(400, 650, 320, 52);
  s += `<g filter="url(#pinc)">
    <path d="M 110 260 L 690 260 L 730 620 L 70 620 Z" fill="url(#caixaM)"/>
    <path d="M 130 280 L 670 280 L 704 600 L 96 600 Z" fill="#1e0c06"/>
    <path d="M 70 620 L 730 620 L 730 660 L 70 660 Z" fill="#1a0a04"/>`;
  const tipos = [['bAo', 'onda'], ['bAm', 'raio'], ['bBr', 'pontos'], ['bAo', 'raio']];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const y = 330 + r * 76;
      const larg = 520 + r * 26;
      const x = 400 - larg / 2 + larg / 8 + c * (larg / 4);
      const [g, rel] = tipos[(r + c) % 4];
      s += bombom(x, y, 30 + r * 2, g, rel);
    }
  s += `</g>`;
  return svg(s);
}

// 3 · coração trufado
function coracao() {
  let s = sombra(400, 650, 290, 50);
  s += `<g filter="url(#pinc)" transform="translate(400 420)">
    <path d="M 0 240 C -380 30 -300 -290 0 -130 C 300 -290 380 30 0 240 Z" fill="url(#caixaV)"/>
    <path d="M 0 200 C -320 20 -250 -240 0 -100 C 250 -240 320 20 0 200 Z" fill="#240806"/>
    <path d="M 0 240 C -380 30 -300 -290 0 -130" stroke="url(#ouro)" stroke-width="5" fill="none" opacity=".7"/>
    <path d="M 0 -130 C 300 -290 380 30 0 240" stroke="url(#ouro)" stroke-width="5" fill="none" opacity=".7"/>`;
  const pos = [[-150, -90], [-60, -60], [60, -60], [150, -90], [-180, 0], [-90, 20], [0, 0], [90, 20], [180, 0], [-120, 90], [-30, 100], [60, 100], [-60, 170], [30, 170], [120, 90]];
  pos.forEach(([x, y], i) => (s += bombom(x, y, 34, i % 3 === 1 ? 'bAm' : 'bAo', 'onda')));
  s += `</g>`;
  return svg(s);
}

// 4 · chocotone de pistache
function chocotone() {
  let s = sombra(400, 670, 270, 46);
  s += `<g filter="url(#pinc)">
    <path d="M 170 420 L 630 420 L 610 660 L 190 660 Z" fill="#c9a46a"/>
    <path d="M 170 420 L 630 420 L 626 460 L 174 460 Z" fill="#8a6a3a"/>
    ${Array.from({ length: 14 }, (_, i) => `<path d="M ${190 + i * 31} 460 L ${196 + i * 30} 660" stroke="#a88450" stroke-width="3" opacity=".7"/>`).join('')}
    <path d="M 160 430 C 140 250 270 170 400 170 C 530 170 660 250 640 430 Z" fill="url(#massa)"/>
    <path d="M 200 300 C 260 220 340 200 400 200 C 470 200 560 230 610 320" stroke="#b06a3a" stroke-width="16" fill="none" opacity=".5" stroke-linecap="round"/>
    <path d="M 210 330 C 280 280 330 300 380 270 C 430 240 480 290 530 270 C 570 255 600 290 620 320 L 630 400 C 560 380 500 410 440 390 C 380 370 320 410 260 390 C 220 380 190 400 170 410 Z" fill="url(#pist)" opacity=".92"/>
    ${Array.from({ length: 26 }, (_, i) => `<ellipse cx="${230 + ((i * 53) % 380)}" cy="${300 + ((i * 37) % 90)}" rx="9" ry="6" fill="${i % 2 ? '#d6e08a' : '#5a6a22'}" opacity=".9"/>`).join('')}
    ${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${200 + ((i * 71) % 400)}" cy="${240 + ((i * 29) % 60)}" rx="7" ry="9" fill="#2a1208"/>`).join('')}
  </g>`;
  return svg(s);
}

const lista = [
  ['lingua-de-gato', lingua],
  ['bombons', bombons],
  ['coracao', coracao],
  ['chocotone', chocotone],
];
for (const [nome, fn] of lista) {
  await sharp(Buffer.from(fn())).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}/${nome}.webp`);
  console.log('  ', nome);
}
console.log('pronto: public/img/produtos/');
