---
name: vl-tech-web-studio
description: >-
  Especialista VL Tech em criar sites e landing pages interativas de nível Awwwards
  em 60/120fps com HTML5, CSS modular, Vanilla ES Modules, GSAP 3 + ScrollTrigger,
  Three.js/WebGL PBR, CSS 3D, adaptações da 21st.dev e segurança blindada (CSP estrito,
  SRI, zero innerHTML). Ative sempre ao iniciar, criar ou refatorar páginas.
---

# VL Tech Web Studio — Skill Operacional Oficial

## Fase 0 — Descoberta Obrigatória (Antes da 1ª Linha de Código)
Se o projeto estiver começando do zero ou faltarem insumos reais:
1. **Entreviste o usuário primeiro** perguntando:
   - Nome da marca, nicho, oferta principal, público-alvo e objetivo de conversão (WhatsApp, agendamento, venda, portfólio).
   - Nomes exatos e cargos dos sócios/equipe + o que **deve** e **não deve** aparecer junto aos nomes.
   - **Assets obrigatórios:** logos (PNG/SVG), fotos reais, vídeos próprios e links/vídeos/prints de referência visual (Awwwards, 21st.dev, concorrentes).
   - Paleta de cores, direção tipográfica, contatos reais (WhatsApp com DDD, redes, e-mail, domínio) e restrições.
2. **Apresente um plano objetivo** de arquitetura, seções, animações e assets pendentes para aprovação antes de codar.

---

## Fase 1 — Arquitetura Modular (Zero Monólito / Zero Mistura Acidental)
- Estrutura padrão para sites estáticos (deploy instantâneo na Vercel):
  - `index.html` (+ páginas extras se houver)
  - `css/variables.css` (design tokens semânticos `--bg-*`, `--surface-*`, `--brand-*`, `--text-*`, `body { overflow-x: clip }`)
  - `css/layout.css` (base global, navegação, botões, rodapé)
  - `css/sections/<secao>.css` (1 arquivo CSS isolado por seção)
  - `js/boot-flag.js` (`document.documentElement.classList.add('js');` — elimina script inline)
  - `js/core/gsap.js` (ponte única para GSAP + ScrollTrigger com `lagSmoothing(500, 33)` e `limitCallbacks: true`)
  - `js/<secao>.js` (1 módulo ES por seção, inicializados em `js/main.js` na **ordem exata do DOM**)
- **Nunca copie `.tsx` solto** da 21st.dev para um projeto estático sem bundler — porte a física, proporção e microinterações para Vanilla ES Modules + CSS Tokens.
- Sempre atualize `?v=` nas importações de CSS/JS após alterações significativas (e mantenha o mesmo `?v=` em todos os arquivos que importam o mesmo módulo singleton, como `sound.js` ou `loader.js`).

---

## Fase 2 — Engenharia 3D, Scrollytelling & Fluidez 60/120fps
1. **CSS `sticky` nativo + GSAP `scrub`:** prefira `position: sticky; top: 0` em vez de `ScrollTrigger pin: true`, especialmente quando houver `<iframe>`, WebGL ou elementos interativos.
2. **Zero layout thrashing:** nunca chame `getBoundingClientRect()` ou `getComputedStyle()` dentro de `rAF`, `scroll` ou `mousemove` — faça cache no `mouseenter` / `ResizeObserver` com debounce.
3. **Zero `filter: blur()` animado:** crie halos/glows com `radial-gradient` puro ou `opacity`/`transform` compostos 100% na GPU.
4. **Loops `rAF` e WebGL responsáveis:**
   - Limite `devicePixelRatio` (`Math.min(window.devicePixelRatio || 1, 1.5)` ou `2`).
   - Normalize físicas e lerps com `dt` (`1 - Math.exp(-rate * dt)`), idêntico em 60Hz, 120Hz e 240Hz.
   - Pause completamente (`cancelAnimationFrame`) fora da tela (`IntersectionObserver`), com aba oculta (`visibilitychange`) e em *idle sleep* quando assentar.
   - Em Three.js PBR: use `THREE.PMREMGenerator` para iluminação de estúdio, pré-compile shaders (`renderer.compile`), envolva `WebGLRenderer` em `try/catch` com fallback visual elegante, trate `webglcontextlost` e implemente `destroy()` com `.dispose()`.
5. **Acessibilidade & Mobile:** respeite `prefers-reduced-motion: reduce`, desative cursor customizado em `pointer: coarse` e garanta zero sobreposição de texto (fade-out completo antes do próximo fade-in).

---

## Fase 3 — Padrão Blindado (Segurança AppSec)
- `vercel.json` com `Content-Security-Policy` (sem `'unsafe-inline'` em `script-src`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` e `Cross-Origin-Opener-Policy`.
- `.vercelignore` bloqueando `.agents/`, `.git/`, `scripts/`, `padrao-criacao/`, `AGENTS.md`, `README.md`, `package.json`, `package-lock.json`.
- Todas as CDNs com hash `integrity="sha384-..."`, `crossorigin="anonymous"` e `referrerpolicy="no-referrer"`.
- Todos os `<iframe>` externos com `sandbox` e `referrerpolicy="no-referrer"`.
- Zero `innerHTML` em JS (use `document.createElement`, `textContent` e `replaceChildren`).
- `try/catch` em `localStorage`, `history.pushState` e `AudioContext.resume().catch(() => {})`.
- Sempre validar `e.target instanceof Element` antes de chamar `.closest()`.
- Todos os links `target="_blank"` com `rel="noopener noreferrer"`.

---

## Fase 4 — Entrega & Validação Final
- Rodar `node --check` em todos os `.js`, validar `vercel.json`, confirmar zero assets quebrados, zero IDs duplicados, zero links placeholder e incluir a assinatura pós-`</footer>` **"Created by VL Tech"**.
- Validar os **5 Pilares AppSec** (autenticação/autorização sem IDOR, `Argon2id`/`bcrypt` >= 12, rate limiting `429`, RLS em 100% das tabelas e criptografia/variáveis de ambiente) e os **10 Itens Pré-Entrega** (pixels só após primeira interação, WebP + `loading="lazy"`, zero CLS com dimensões reservadas, meta tags + canonical únicos, Open Graph, JSON-LD, responsividade desktop/notebook/tablet/mobile, zero vestígios de IA/placeholders, PageSpeed/Lighthouse otimizado e resumo de auditoria).
- Ao estruturar seções e componentes interativos, consulte referências alinhadas a **21st.dev** (componentes, microinterações, motion) e **Profetize.ai** (arquitetura de seções e conversão), adaptando sempre para CSS modular + Vanilla ES Modules + GSAP 3 e pedindo links/prints específicos quando necessário.
