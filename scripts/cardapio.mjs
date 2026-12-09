// Puxa o cardápio inteiro do Goomer (itens, descrições, preços, fotos, endereço, horário e WhatsApp),
// baixa as fotos em WebP para public/img/cardapio/ e escreve o HTML do cardápio dentro do index.html,
// entre <!-- cardapio:inicio --> e <!-- cardapio:fim -->. HTML estático: bom para busca e sem JS para montar.
// Uso: npm run cardapio        (rode de novo sempre que o cardápio mudar no Goomer)
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const SLUG = 'v-chica-chocolates';
const INFO = `https://api-go.goomer.app/v2/establishments/${SLUG}/info?mode=slug&provider=ggo`;
const PEDIR = `https://${SLUG}.goomer.app/`;
const PASTA_FOTOS = 'public/img/cardapio';

// categorias do site: nome no Goomer → nome curto (a ordem daqui é a ordem do site)
const CATEGORIAS = [
  ['COMIDINHAS', 'Comidinhas'],
  ['Sobremesas Vó Chica', 'Sobremesas'],
  ['Presentes Vó Chica', 'Presentes'],
  ['Cesta Vó Chica', 'Cestas'],
  ['Natal Vó Chica', 'Natal'],
];
const ADICIONAIS = 'Adicionais'; // vira uma linha no pé do cardápio
// fora do site: itens de ajuste de preço do caixa e a Páscoa passada (sem fotos)
const IGNORAR_ITEM = /^avulso\b/i;
const IGNORAR_CATEGORIA = /p[aá]scoa/i;

const limpa = (s = '') => s.replace(/\s+/g, ' ').trim();
const ehCaixaAlta = (s) => {
  const letras = s.replace(/[^A-Za-zÀ-ÿ]/g, '');
  return letras.length > 3 && letras === letras.toUpperCase();
};
const frase = (s) => {
  s = limpa(s);
  if (ehCaixaAlta(s)) s = s.toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const real = (v) => `R$ ${v.toFixed(2).replace('.', ',')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// nome do Goomer → { nome, etiqueta }: "verificar disponibilidade", "sobre encomenda" e "COMBO" viram etiqueta
function trataNome(bruto) {
  let etiqueta = '';
  let n = bruto;
  const partes = n.split(/\s{3,}/);
  if (partes.length > 1) {
    n = partes[0];
    etiqueta = frase(partes.slice(1).join(' '));
  }
  if (/verificar disponibilidade/i.test(n)) {
    etiqueta = 'Consulte a disponibilidade';
    n = n.replace(/verificar disponibilidade/i, '');
  }
  if (/sobre encomenda|sob encomenda/i.test(n)) {
    etiqueta = 'Sob encomenda';
    n = n.replace(/\.?\s*sobre encomenda\.?|\.?\s*sob encomenda\.?/i, '');
  }
  return { nome: frase(n.replace(/\s+\.$/, '')), etiqueta };
}

// preço para a lista (texto) e para a sacola: valor, "a partir de" e opções com nome (Urso M / G)
function precos(p) {
  const lista = (p.prices || []).filter((x) => typeof x.price === 'number');
  if (!lista.length) return { texto: '', valor: 0, apartir: false, opcoes: [] };
  const menor = Math.min(...lista.map((x) => x.price));
  if (lista.length === 1) return { texto: (p.min_price_flag ? 'a partir de ' : '') + real(lista[0].price), valor: lista[0].price, apartir: !!p.min_price_flag, opcoes: [] };
  const nomes = lista.map((x) => limpa(x.name));
  const distintos = new Set(nomes).size === lista.length && nomes.every(Boolean);
  if (distintos) return { texto: lista.map((x) => `${limpa(x.name)} ${real(x.price)}`).join(' · '), valor: menor, curto: `a partir de ${real(menor)}`, apartir: false, opcoes: lista.map((x) => [limpa(x.name), x.price]) };
  return { texto: `a partir de ${real(menor)}`, valor: menor, apartir: true, opcoes: [] };
}

async function baixaFoto(p) {
  const url = p.images?.large || p.images?.medium;
  if (!url) return null;
  const base = `${PASTA_FOTOS}/${p.id}-${p.version || 'v'}`;
  const grande = `${base}.webp`;
  const pequena = `${base}-p.webp`;
  if (!existsSync(grande) || !existsSync(pequena)) {
    const r = await fetch(url);
    if (!r.ok) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    await sharp(buf).rotate().resize(720, 720, { fit: 'cover' }).webp({ quality: 76 }).toFile(grande);
    await sharp(buf).rotate().resize(176, 176, { fit: 'cover' }).webp({ quality: 72 }).toFile(pequena);
  }
  return { grande: grande.replace('public', ''), pequena: pequena.replace('public', '') };
}

// ---------- dados ----------
const info = await (await fetch(INFO)).json();
const loja = info.info;
const end = info.settings.address;
const menuUrl = `${loja.menu}?provider=ggo`;
const { products } = await (await fetch(menuUrl)).json();
mkdirSync(PASTA_FOTOS, { recursive: true });

const porGrupo = new Map();
for (const p of products) {
  const g = limpa(p.group_name);
  if (IGNORAR_CATEGORIA.test(g) || IGNORAR_ITEM.test(limpa(p.name))) continue;
  if (!porGrupo.has(g)) porGrupo.set(g, []);
  porGrupo.get(g).push(p);
}

const grupos = [];
for (const [chave, nome] of CATEGORIAS) {
  const itens = porGrupo.get(chave) || [];
  const lista = [];
  for (const p of itens) {
    const { nome: n, etiqueta } = trataNome(p.name);
    const foto = await baixaFoto(p);
    lista.push({ nome: n, etiqueta, desc: frase(p.description || ''), preco: precos(p), foto });
  }
  grupos.push({ nome, id: `cat-${slug(nome)}`, itens: lista });
  console.log(`  ${nome}: ${lista.length} itens, ${lista.filter((i) => i.foto).length} com foto`);
}
const adicionais = (porGrupo.get(ADICIONAIS) || []).map((p) => `${frase(p.name)} ${real(p.price_tag)}`);

// horário: [{from:'Ter',to:'Sab',open:'09:00',close:'18:00'}, …] → dias 0–6 (0 = domingo)
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
const NOMES_DIA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const semana = DIAS.map(() => null);
for (const h of loja.hours || []) {
  const a = DIAS.indexOf(h.from), b = DIAS.indexOf(h.to);
  for (let d = a; ; d = (d + 1) % 7) {
    semana[d] = [h.open, h.close];
    if (d === b) break;
  }
}
const hora = (s) => s.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
const linhasHorario = [];
for (let d = 0; d < 7; d++) {
  const o = (d + 1) % 7; // começa na segunda
  linhasHorario.push([NOMES_DIA[o], semana[o] ? `${hora(semana[o][0])} às ${hora(semana[o][1])}` : 'Fechado', o]);
}
const fone = String(loja.order_phone || info.settings.mm_whatsapp_phone_number || '').replace(/\D/g, '');
const foneBonito = fone.length >= 12 ? `(${fone.slice(2, 4)}) ${fone.slice(4, 9)}-${fone.slice(9)}` : fone;
const endereco = `${limpa(end.street)}, ${limpa(end.number)} · ${limpa(end.neighborhood)}`;
const cidade = `${limpa(end.city)}, ${limpa(end.state)}`;

// ---------- HTML ----------
const anel = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const r1 = 49.2, r2 = 47.4;
  return `<line x1="${(50 + Math.sin(a) * r1).toFixed(2)}" y1="${(50 - Math.cos(a) * r1).toFixed(2)}" x2="${(50 + Math.sin(a) * r2).toFixed(2)}" y2="${(50 - Math.cos(a) * r2).toFixed(2)}"/>`;
}).join('');
const primeiraFoto = grupos.flatMap((g) => g.itens).find((i) => i.foto)?.foto.grande || '';
const n2 = (i) => String(i + 1).padStart(2, '0');

// cada item é um botão que abre o produto em tela cheia (src/js/produto.js lê os data-* e os textos)
const item = (it) => `
            <li class="item"${it.foto ? ` data-foto="${it.foto.grande}"` : ''} data-nome="${esc(it.nome)}" data-preco="${esc(it.preco.texto)}" data-valor="${it.preco.valor}"${it.preco.apartir ? ' data-apartir' : ''}${it.preco.opcoes.length ? ` data-opcoes="${esc(JSON.stringify(it.preco.opcoes))}"` : ''}>
              <button class="item__botao" type="button" aria-haspopup="dialog">
                ${it.foto ? `<img class="item__foto" src="${it.foto.pequena}" width="176" height="176" alt="" loading="lazy" decoding="async" />` : '<span class="item__foto item__foto--vazia" aria-hidden="true"></span>'}
                <span class="item__texto">
                  <span class="item__linha"><span class="item__nome">${esc(it.nome)}</span><span class="item__pontos" aria-hidden="true"></span><span class="item__preco">${esc(it.preco.curto || it.preco.texto)}</span></span>
                  ${it.desc ? `<span class="item__desc">${esc(it.desc)}</span>` : ''}
                  ${it.preco.curto ? `<span class="item__desc item__desc--precos">${esc(it.preco.texto)}</span>` : ''}
                  ${it.etiqueta ? `<span class="item__etiqueta">${esc(it.etiqueta)}</span>` : ''}
                </span>
              </button>
            </li>`;

const html = `<!-- cardapio:inicio (gerado por npm run cardapio a partir do Goomer; não edite à mão) -->
  <section class="cardapio" id="cardapio" aria-labelledby="cardapio-titulo" data-horario='${JSON.stringify(semana)}'>
    <div class="cardapio__corpo">
    <div class="cardapio__palco">
      <div class="cardapio__lado">
        <p class="cardapio__rotulo">(Cardápio)</p>
        <h2 class="cardapio__nome" id="cardapio-titulo">
          <span class="cardapio__nome-item is-on" data-grupo-nome="-1">Cardápio</span>
          ${grupos.map((g, i) => `<span class="cardapio__nome-item" data-grupo-nome="${i}" aria-hidden="true">${esc(g.nome)}</span>`).join('\n          ')}
        </h2>
        <ol class="cardapio__indice">
          ${grupos.map((g, i) => `<li><a href="#${g.id}" data-grupo-link="${i}"><span>${n2(i)}</span> ${esc(g.nome)}</a></li>`).join('\n          ')}
        </ol>
      </div>
      <figure class="cardapio__circulo" aria-hidden="true">
        <svg class="cardapio__anel" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46.6"/>${anel}</svg>
        <div class="cardapio__foto">
          <img class="is-on" src="${primeiraFoto}" alt="" width="720" height="720" loading="lazy" decoding="async" />
          <img src="${primeiraFoto}" alt="" width="720" height="720" loading="lazy" decoding="async" />
        </div>
        <figcaption class="cardapio__legenda"></figcaption>
      </figure>
    </div>

    <div class="cardapio__abre">
      <p class="cardapio__resumo">${grupos.reduce((n, g) => n + g.itens.length, 0)} itens em ${grupos.length} categorias, com descrição e preço. Abra o cardápio e escolha uma categoria.</p>
      <ul class="cardapio__categorias">
        ${grupos.map((g, i) => `<li><a href="#${g.id}" data-grupo-link="${i}"><span class="item__nome">${esc(g.nome)}</span><span class="item__pontos" aria-hidden="true"></span><span class="cardapio__conta">${g.itens.length} itens</span></a></li>`).join('\n        ')}
      </ul>
      <button class="pilula pilula--tinta cardapio__botao" type="button" data-abre-cardapio aria-expanded="false" aria-controls="cardapio-listas">Ver cardápio</button>
    </div>

    <div class="cardapio__listas" id="cardapio-listas" hidden>
      <nav class="cardapio__chips" aria-label="Categorias do cardápio">
        ${grupos.map((g, i) => `<a href="#${g.id}" data-grupo-link="${i}"${i === 0 ? ' class="is-atual"' : ''}>${esc(g.nome)}</a>`).join('\n        ')}
      </nav>
      ${grupos
        .map(
          (g, i) => `
      <details class="cardapio__grupo" id="${g.id}" data-grupo="${i}">
        <summary class="cardapio__grupo-nome"><h3><span>${n2(i)}</span> ${esc(g.nome)}</h3><small>${g.itens.length} itens</small><span class="cardapio__mais" aria-hidden="true"></span></summary>
        <ul class="cardapio__itens">${g.itens.map(item).join('')}
        </ul>
      </details>`,
        )
        .join('')}
    </div>
    </div>

    <div class="cardapio__pe">
      ${adicionais.length ? `<p class="cardapio__adicionais"><strong>Adicionais:</strong> ${esc(adicionais.join(' · '))}.</p>` : ''}
      <div class="cardapio__info">
        <div>
          <p class="cardapio__info-rotulo">(Endereço)</p>
          <p>${esc(endereco)}<br />${esc(limpa(end.complement) || '')}${end.complement ? ' · ' : ''}${esc(cidade)}</p>
          <a class="cardapio__link" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${end.street}, ${end.number}, ${end.city} - ${end.state}`)}" target="_blank" rel="noopener noreferrer">Ver no mapa</a>
        </div>
        <div>
          <p class="cardapio__info-rotulo">(Horário)</p>
          <p class="cardapio__status" data-status><span class="cardapio__status-ponto"></span><span data-status-texto>Horário da loja</span></p>
          <table class="cardapio__semana">
            ${linhasHorario.map(([d, h, o]) => `<tr data-dia="${o}"><th scope="row">${d}</th><td>${h}</td></tr>`).join('\n            ')}
          </table>
        </div>
        <div>
          <p class="cardapio__info-rotulo">(Pedidos)</p>
          <p>Retirada e delivery pelo cardápio online${fone ? `, ou pelo WhatsApp ${esc(foneBonito)}` : ''}.</p>
          <div class="cardapio__botoes">
            <a class="pilula pilula--tinta" href="${PEDIR}" target="_blank" rel="noopener noreferrer">Pedir delivery</a>
            ${fone ? `<a class="pilula pilula--contorno-tinta" href="https://wa.me/${fone}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
          </div>
        </div>
      </div>
    </div>
  </section>
  <!-- cardapio:fim -->`;

const index = readFileSync('index.html', 'utf8');
const ini = index.indexOf('<!-- cardapio:inicio');
const fim = index.indexOf('<!-- cardapio:fim -->');
if (ini < 0 || fim < 0) throw new Error('marcadores <!-- cardapio:inicio --> e <!-- cardapio:fim --> não encontrados no index.html');
writeFileSync('index.html', index.slice(0, ini) + html + index.slice(fim + '<!-- cardapio:fim -->'.length));

console.log(`pronto: ${grupos.reduce((s, g) => s + g.itens.length, 0)} itens no index.html`);
