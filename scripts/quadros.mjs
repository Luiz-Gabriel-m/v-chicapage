// Transforma os nove clipes do filme (c1.mp4 … c9.mp4) nos quadros que o site toca:
// deitados (1440 × 812) e em pé (608 × 1080, recorte do meio em 9:16), em public/filme/,
// grava src/js/manifesto.js (o site passa do modo pintura para o modo quadros)
// e refaz a foto do hero a partir do quadro 0 do primeiro clipe.
// Uso: npm run quadros [-- <pasta dos clipes>]   (padrão: arquivos/filme)
// Opcional na mesma pasta: curvas.json = { "c1": [0, 0.03, …, 1], … } (posição no clipe, em pontos iguais de rolagem)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir, cpus } from 'node:os';
import sharp from 'sharp';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

const PASTA = process.argv[2] || 'arquivos/filme';
const FPS = 24;
const N = 9;
const ffmpeg = ffmpegInstaller.path;
try {
  chmodSync(ffmpeg, 0o755); // o script de instalação do pacote pode não ter rodado (npm 11)
} catch {
  /* Windows ou já executável */
}

const clipes = Array.from({ length: N }, (_, i) => join(PASTA, `c${i + 1}.mp4`));
const faltando = clipes.filter((c) => !existsSync(c));
if (faltando.length) {
  console.error(`faltam clipes em ${PASTA}: ${faltando.map((f) => f.split(/[\\/]/).pop()).join(', ')}`);
  process.exit(1);
}
let curvas = {};
if (existsSync(join(PASTA, 'curvas.json'))) curvas = JSON.parse(readFileSync(join(PASTA, 'curvas.json'), 'utf8'));

rmSync('public/filme', { recursive: true, force: true });
const capitulos = [];

for (let i = 0; i < N; i++) {
  const tmp = join(tmpdir(), `vochica-c${i + 1}-${Date.now()}`);
  mkdirSync(tmp, { recursive: true });
  execFileSync(ffmpeg, ['-v', 'error', '-i', clipes[i], '-vf', `fps=${FPS}`, join(tmp, '%04d.png')]);
  const pngs = readdirSync(tmp).filter((f) => f.endsWith('.png')).sort();
  const dirD = `public/filme/deitado/c${i + 1}`;
  const dirP = `public/filme/empe/c${i + 1}`;
  mkdirSync(dirD, { recursive: true });
  mkdirSync(dirP, { recursive: true });
  // codifica vários quadros ao mesmo tempo
  const fila = [...pngs];
  const trabalha = async () => {
    for (let f = fila.shift(); f; f = fila.shift()) await codifica(f);
  };
  const codifica = async (f) => {
    const src = join(tmp, f);
    await sharp(src).resize(1440, 812, { fit: 'cover' }).webp({ quality: 72 }).toFile(join(dirD, f.replace('.png', '.webp')));
    const m = await sharp(src).metadata();
    const w = Math.round((m.height * 9) / 16);
    await sharp(src)
      .extract({ left: Math.round((m.width - w) / 2), top: 0, width: w, height: m.height })
      .resize(608, 1080)
      .webp({ quality: 72 })
      .toFile(join(dirP, f.replace('.png', '.webp')));
  };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, cpus().length - 1)) }, trabalha));
  if (i === 0) {
    const primeiro = join(tmp, pngs[0]);
    const m = await sharp(primeiro).metadata();
    const w = Math.round((m.height * 9) / 16);
    await sharp(primeiro).resize(2688, 1512, { fit: 'cover' }).webp({ quality: 82 }).toFile('public/cenas/00-galeria.webp');
    await sharp(primeiro)
      .extract({ left: Math.round((m.width - w) / 2), top: 0, width: w, height: m.height })
      .resize(1512, 2688)
      .webp({ quality: 82 })
      .toFile('public/cenas/00-galeria-retrato.webp');
  }
  rmSync(tmp, { recursive: true, force: true });
  const cap = { quadros: pngs.length };
  if (Array.isArray(curvas[`c${i + 1}`])) cap.curva = curvas[`c${i + 1}`];
  capitulos.push(cap);
  console.log(`  c${i + 1}: ${pngs.length} quadros`);
}

writeFileSync(
  'src/js/manifesto.js',
  `// Gerado por \`npm run quadros\` em ${new Date().toISOString().slice(0, 10)}.\n` +
    `// Para voltar às pinturas: export const MANIFESTO = null;\n` +
    `export const MANIFESTO = ${JSON.stringify({ fps: FPS, capitulos })};\n`,
);
console.log('pronto: public/filme/');
