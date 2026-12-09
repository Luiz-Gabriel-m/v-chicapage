# Receitas do filme da Vó Chica

O site já roda com **nove pinturas provisórias** (`public/cenas/`, geradas por `npm run cenas`), animadas pela câmera do motor. Para chegar ao nível do modelo (um filme pintado de verdade, preso à rolagem), gere **nove clipes de 5 s** com as receitas abaixo, salve como `arquivos/filme/c1.mp4` … `c9.mp4` e rode:

```bash
npm run quadros      # clipes → public/filme/ + src/js/manifesto.js
npm run build
```

O motor passa sozinho do modo pintura para o modo quadros. Para voltar, ponha `export const MANIFESTO = null;` em `src/js/manifesto.js`.

## Regras para todos os clipes

- **Estilo:** pintura acadêmica do século XIX filmada com lente de cinema: pincelada visível, profundidade de campo, luz de tarde ou de vela, paleta quente de cacau, caramelo e verde-folha. Sem texto, sem logotipo, sem marca d'água.
- **Formato:** 16:9, 1920 × 1080 (ou maior), 24 fps, 5 s, sem áudio.
- **Emendas:** o **quadro final de um clipe é o quadro inicial do seguinte**. Gere primeiro os 10 quadros-chave (imagens) e depois cada clipe como "do quadro A ao quadro B" (image-to-video com primeiro e último quadro).
- **O meio importa:** no celular o site mostra só o recorte central em 9:16. Mantenha o assunto principal no terço do meio.
- **Espaço para a frase:** cada cena tem um vazio onde a frase mora (indicado em cada receita). Não ponha nada importante ali.
- **Pessoas:** se aparecerem, de costas, em silhueta ou só as mãos. Nunca um rosto reconhecível.

## Os quadros-chave (imagens)

| # | Quadro | Prompt (base) |
|---|---|---|
| Q0 | Galeria | Galeria de museu escura, parede marrom quase preta, vista de trás do público (cabeças e ombros em silhueta no terço de baixo). No meio, um quadro de moldura dourada larga, iluminado por um spot quente: dentro dele, um cacaueiro carregado de frutos amarelos, laranja e vinho sob um céu de fim de tarde, pintado como óleo do século XIX. Parede escura e vazia à esquerda. |
| Q1 | Dentro do quadro | O mesmo cacaueiro, agora ocupando a tela inteira, como se a câmera tivesse entrado na pintura. Frutos no tronco, folhas grandes, céu dourado livre no terço de cima. |
| Q2 | Mãos e fruto | Close de duas mãos abrindo um fruto de cacau maduro com um facão, sobre uma mesa rústica; as sementes brancas em polpa à mostra; um cesto de frutos ao fundo, desfocado. Terço de baixo escuro. |
| Q3 | Secagem | Barcaça de madeira ao sol, coberta de amêndoas de cacau espalhadas, um rodo de madeira; à direita, a parede escura de um galpão (vazio para a frase). |
| Q4 | Torra | Tacho de ferro sobre fogo de lenha com amêndoas torrando, fumaça subindo, pá de madeira; brasa laranja no pé, fundo escuro. |
| Q5 | Temperagem | Chocolate derretido espalhado em ondas numa pedra de mármore, uma espátula de aço, uma tigela de chocolate; à esquerda, parede escura iluminada por vela (vazio para a frase). |
| Q6 | Natureza-morta | Mesa escura com caixa aberta de bombons, pilha de barras, caixa em forma de coração com trufas, línguas de gato em leque, um fruto de cacau; cortina escura atrás; terço de baixo livre para a legenda. |
| Q7 | Cafeteria | Mesa de café junto a uma janela com luz de tarde: cappuccino com coração na espuma, fatia de bolo de chocolate, brownie com sorvete, pão de queijo. Terço de baixo mais escuro. |
| Q8 | Galeria (fecho) | A mesma galeria do Q0, agora com a moldura dourada mais larga mostrando exatamente o Q7 dentro dela. |

## Os clipes

| Clipe | De → Para | O que a câmera faz |
|---|---|---|
| c1 | Q0 → Q1 | Atravessa o público devagar; a moldura passa pelas bordas e a pintura ganha vida (as folhas começam a se mover). |
| c2 | Q1 → (Q1 mais perto do céu) | Sobe pelo tronco, passa pelos frutos e abre para a copa e o céu. |
| c3 | → Q2 | Corte para as mãos: o facão abre o fruto e as sementes aparecem. |
| c4 | Q2 → Q3 | As sementes caem na barcaça; a câmera recua e mostra a secagem ao sol. |
| c5 | Q3 → Q4 | O rodo junta as amêndoas; fusão para o tacho no fogo; a fumaça sobe. |
| c6 | Q4 → Q5 | As amêndoas viram líquido; a câmera desce até o chocolate sendo espalhado na pedra. |
| c7 | Q5 → Q6 | O chocolate escorre para as fôrmas; a câmera afasta e a mesa vira uma natureza-morta. |
| c8 | Q6 → Q7 | A mesa dos chocolates é a ponta de uma mesa de café; a câmera desliza até a xícara. |
| c9 | Q7 → Q8 | Afasta até a mesa virar um quadro na mesma galeria do começo. |

## Fotos dos produtos

As quatro imagens da vitrine (`public/img/produtos/`) também são provisórias (`node scripts/produtos.mjs`). Troque por fotos reais, **800 × 800, fundo escuro ou recortado**, com os mesmos nomes: `lingua-de-gato.webp`, `bombons.webp`, `coracao.webp`, `chocotone.webp`.
