# Regras do Projeto — Padrão VL Tech Studio

Este repositório segue o **Padrão Oficial de Engenharia e Design da VL Tech** para sites e landing pages interativas de alta conversão e estética Awwwards.

## Regras Obrigatórias

1. **Briefing & Assets Antes de Codar:**
   - No início de qualquer novo projeto (ou seção grande), **sempre** valide com o usuário: nomes exatos e cargos permitidos, links reais (WhatsApp/redes/domínio), logos, fotos reais, vídeos e referências visuais antes de escrever código.
   - Nunca invente números de WhatsApp (`5511999999999`), URLs fictícias ou biografias não autorizadas.
2. **Ativar a Skill do Projeto:**
   - Sempre leia `.agents/skills/vl-tech-web-studio/SKILL.md` antes de criar/refatorar seções interativas, animações GSAP, cenas 3D (Three.js/CSS 3D) ou adaptar referências da **21st.dev**.
3. **Performance Real 60/120fps:**
   - Use `position: sticky` nativo + GSAP `scrub` (evite `ScrollTrigger pin` com `<iframe>`).
   - Use `body { overflow-x: clip }` (nunca `overflow-x: hidden`, que quebra `sticky`).
   - Zero `filter: blur()` animado, zero `getBoundingClientRect()` em `scroll`/`mousemove`/`rAF`, *idle sleep* e `IntersectionObserver` + `visibilitychange` em todos os loops `rAF`/WebGL.
4. **Padrão Blindado (AppSec):**
   - Zero `<script>` inline (use `js/boot-flag.js`), CSP estrito sem `'unsafe-inline'` em `script-src`, hashes SRI `sha384` em todas as CDNs, `sandbox` em `<iframe>`, zero `innerHTML` em JS, `.vercelignore` protegendo arquivos internos e `target="_blank" rel="noopener noreferrer"` em todos os links externos.
5. **Assinatura Oficial VL Tech:**
   - Mantenha a barra `.vl-tech-credit-bar` ("Created by VL Tech") após o `</footer>` em todas as páginas, sem alterar o footer do cliente.
6. **Auditoria Final (Segurança 5/5 + Pré-Entrega 10/10):**
   - Antes do deploy, valide os 5 pilares de segurança (Auth/RBAC/IDOR, Argon2id/bcrypt >= 12, Rate Limiting 429, RLS em 100% das tabelas e criptografia/env secrets) e os 10 itens pré-entrega (pixels após 1ª interação, WebP + lazy loading, zero CLS, meta tags/canonical por página, Open Graph, JSON-LD, responsividade total, zero vestígios de IA/placeholders, Lighthouse/PageSpeed e checklist final).
7. **Referências Visuais (21st.dev & Profetize.ai):**
   - Ao desenhar seções e interações, busque referências inspiradas em **21st.dev** (componentes/motion) e **Profetize.ai** (estrutura de seções e conversão), convertendo sempre para a arquitetura modular VL Tech sem colar `.tsx` solto nem inventar links/códigos inexistentes.

---

# Vó Chica Chocolates: guia do projeto

Landing page da **Vó Chica Chocolates** (loja de chocolates e cafeteria em Toledo, MG), no modelo "a página inteira é um filme pintado, preso à rolagem": o hero é uma galeria com um quadro (o cacaueiro); rolando, a câmera entra no quadro e segue o cacau da árvore até a xícara na cafeteria; no fim, se afasta até a mesa virar outro quadro na mesma galeria.

## Stack
- **Vite** sem framework, **GSAP** (véu do corte) e **Lenis** (rolagem com freio). Node 20.19+.
- `npm run dev` (porta 5360) · `npm run build` → `dist/` · deploy na Vercel (`vercel.json` com CSP e cabeçalhos).
- `npm run cenas` repinta as 9 pinturas provisórias (`scripts/cenas.mjs` → `public/cenas/`, lento: ~2 min por cena).
- `node scripts/produtos.mjs` repinta os 4 produtos da vitrine; `node scripts/logo.mjs` refaz o logo creme a partir de `assets/logo.jpg`.
- `npm run cardapio` puxa o cardápio inteiro do Goomer (API pública do cardápio web), baixa as fotos em WebP para `public/img/cardapio/` e reescreve o HTML entre `<!-- cardapio:inicio -->` e `<!-- cardapio:fim -->` no `index.html`. Rode de novo quando o cardápio mudar. Categorias, nomes curtos e o que fica de fora (itens "avulso", Páscoa) em `CATEGORIAS`/`IGNORAR_*` no script.
- `npm run quadros` transforma os clipes reais (`arquivos/filme/c1.mp4`…`c9.mp4`) em quadros e liga o modo quadros (`src/js/manifesto.js`). Receitas dos clipes em `arquivos/receitas/`.

## Arquitetura
```
index.html                    todo o conteúdo (frases, vitrine, rodapé) + JSON-LD
src/css/variables.css         tokens (cacau #0d0806, creme #f3ebe2, acento caramelo #e8c39a) e @font-face
src/css/layout.css            base, pílulas, véu de corte, barra de rolagem própria
src/css/sections/*.css        nav, filme, vitrine, rodape, vl-tech-credit-bar
src/js/main.js                boot na ordem do DOM, links internos (perto rola, longe corta pelo véu)
src/js/cenas.js               ROTEIRO: capítulos, telas de rolagem, câmera (retângulo de/para), véu, foco no celular
src/js/filme.js               motor: canvas preso, rolagem → t, perseguição com teto, textos por marco, âncoras, legendas
src/js/core/rolagem.js        Lenis + freio (folga máx. 0,3 tela ≈ 1,8 tela/s), .is-scrolling, irPara com véu
src/js/core/barra.js          barra de rolagem própria arrastável
src/js/cardapio.js            cardápio: fechado até "Ver cardápio", categorias em sanfona (<details>), cúpula, nav em tinta, foto em foco, horário ao vivo
src/js/ficha.js               ficha do produto: clicar num item abre foto grande, texto inteiro, preço e pedidos (← → anda na categoria)
src/js/sacola.js              sacola: guarda no localStorage, resumo do pedido vai para o WhatsApp da loja (pagamento/entrega combinados na conversa)
src/js/loja.js                número do WhatsApp dos pedidos (WHATSAPP) e formato de preço: troque o número só aqui
src/js/loader.js              pré-carregamento com o logo que se enche (espera a 1ª pintura e as fontes, máx. 7 s)
src/js/core/dialogo.js        diálogo comum (vitrine e ficha): trava rolagem, fundo inerte, foco preso, Esc
src/css/sections/ficha.css    ficha + .carregando (o fruto do cacau que enche: o aviso de carregando dentro do site)
src/css/sections/cardapio.css identidade do cardápio (papel creme, Playfair itálico, foto redonda com anel; celular em uma coluna)
src/js/vitrine.js, menu.js    diálogo com foco preso / menu do celular
```

## Regras do filme
1. Nada trava a rolagem: a tela é `sticky`, o filme só persegue a posição (`1 - exp(-8·dt)`, teto 2,6 capítulos/s).
2. Texto por marco (`data-de`/`data-ate` em fração do capítulo, na `.cena`): entra e sai por classe, nunca preso ao scrub. Sem `filter: blur` animado.
3. Cada frase mora no vazio do quadro; o véu da cena (`veu` em `cenas.js`: topo, pe, esquerda, direita) só liga com a frase no ar.
4. Medidas só no resize (`filme.mede`); no scroll, só `transform`/`opacity`/classes em nós-folha com dirty-check. O laço rAF dorme quando nada anda.
5. O cardápio sobe por cima da galeria do fecho em cúpula: o filme ganha uma tela extra no fim e o cardápio tem `margin-top` de −1 tela, medido no resize. O rodapé vem depois do cardápio.
6. Emendas que precisam bater: o fim do capítulo 0 (moldura da galeria) = a pintura do capítulo 1 inteira; o fim do capítulo 7 (cafeteria inteira) = a moldura do fecho. Os números das molduras estão em `QUADROS` (iguais em `scripts/cenas.mjs` e `src/js/cenas.js`).

## O que ainda é provisório
- As 9 pinturas do filme e as 4 imagens dos produtos (pintadas por código). Trocar pelos clipes/fotos reais.
- Endereço, horário e WhatsApp vêm do Goomer (09/12/2026). O WhatsApp da sacola é o telefone de pedidos do Goomer: confirme com a loja (troca em `src/js/loja.js`). Domínio ainda não informado.
- Preços (vitrine e cardápio) conferidos no Goomer em 09/12/2026; rode `npm run cardapio` antes de publicar.
