// Gera as versões do logo para o site escuro: traço creme sobre fundo transparente.
// Uso: node scripts/logo.mjs [caminho do logo] (padrão: assets/logo.jpg)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const origem = process.argv[2] || 'assets/logo.jpg';
const CREME = [243, 235, 226];
const ESCALA = 3; // o original tem 512 px: amplia antes de recortar para o traço sair liso

mkdirSync('public/img', { recursive: true });

const base = sharp(origem).resize({ width: 512 * ESCALA, kernel: 'lanczos3' }).greyscale();
const { data, info } = await base.raw().toBuffer({ resolveWithObject: true });

// alfa = quanto o pixel é escuro (o logo é marrom sobre branco)
const rgba = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) {
  const l = data[i * info.channels];
  let a = (232 - l) / (232 - 90);
  a = Math.max(0, Math.min(1, a));
  rgba[i * 4] = CREME[0];
  rgba[i * 4 + 1] = CREME[1];
  rgba[i * 4 + 2] = CREME[2];
  rgba[i * 4 + 3] = Math.round(a * 255);
}
const cheio = () => sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } });
const s = (v) => Math.round(v * ESCALA);

// logo inteiro (rodapé)
await cheio().extract({ left: s(20), top: s(70), width: s(472), height: s(350) })
  .resize({ width: 640 }).webp({ quality: 92, alphaQuality: 100 }).toFile('public/img/logo-creme.webp');

// a árvore no círculo (nav, favicon)
await cheio().extract({ left: s(167), top: s(64), width: s(208), height: s(208) })
  .resize({ width: 160 }).png({ compressionLevel: 9 }).toFile('public/img/marca.png');

// só a assinatura "Vó Chica"
await cheio().extract({ left: s(28), top: s(276), width: s(456), height: s(106) })
  .resize({ width: 420 }).webp({ quality: 92, alphaQuality: 100 }).toFile('public/img/assinatura.webp');

// favicon: árvore creme sobre o fundo da marca
const arvore = await cheio().extract({ left: s(167), top: s(64), width: s(208), height: s(208) })
  .resize({ width: 52 }).png().toBuffer();
await sharp({ create: { width: 64, height: 64, channels: 4, background: { r: 13, g: 8, b: 6, alpha: 1 } } })
  .composite([{ input: arvore, left: 6, top: 6 }]).png().toFile('public/favicon.png');

console.log('logo: public/img/logo-creme.webp, marca.png, assinatura.webp, public/favicon.png');
