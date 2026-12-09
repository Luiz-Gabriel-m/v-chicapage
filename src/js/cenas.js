// Os capítulos do filme: do quadro na galeria ao café na mesa, e de volta à galeria.
// Coordenadas em pixels da pintura (1920 × 1080 deitada; 1080 × 1920 nas galerias em pé).
// A câmera é um retângulo da pintura que deve cobrir a tela: "de" no início do capítulo, "para" no fim.
// null = a pintura inteira. topo: 'de' ou 'para' = nesse lado (a galeria inteira), numa tela mais
// larga que 16:9 o corte encosta no alto da parede em vez do meio, para a moldura não subir para
// baixo da nav (o público, embaixo, é o que sobra cortado).

// interior da moldura de cada galeria (o mesmo número de scripts/cenas.mjs)
export const QUADROS = {
  galeria: { deitada: [700, 200, 760, 427.5], empe: [150, 620, 780, 438.75] },
  fecho: { deitada: [700, 200, 760, 427.5], empe: [140, 600, 800, 450] },
};

export const CAPITULOS = [
  {
    // a galeria: a câmera atravessa o público e entra no quadro
    id: 'inicio', sala: 0, telas: 1.4,
    img: '00-galeria', retrato: '00-galeria-retrato',
    cam: { de: null, para: 'galeria' },
    topo: 'de',
    fade: 0.04,
  },
  {
    // o cacaueiro: o céu fica livre para a frase
    id: 'cacau', sala: 1, telas: 1.8, img: '01-cacaueiro',
    cam: { de: null, para: [240, 20, 1440, 810] },
    fx: 960, veu: 'topo',
  },
  {
    id: 'colheita', sala: 2, telas: 1.7, img: '02-colheita',
    cam: { de: [160, 60, 1600, 900], para: [380, 230, 1200, 675] },
    fx: 860, veu: 'pe',
  },
  {
    id: 'atelie', sala: 3, telas: 1.7, img: '03-secagem',
    cam: { de: [300, 60, 1620, 911.25], para: [420, 200, 1500, 843.75] },
    fx: 640, veu: 'direita',
  },
  {
    id: 'torra', sala: 3, telas: 1.7, img: '04-torra',
    cam: { de: [240, 20, 1440, 810], para: [460, 200, 1000, 562.5] },
    fx: 960, veu: 'pe',
  },
  {
    id: 'ponto', sala: 3, telas: 1.7, img: '05-temperagem',
    cam: { de: [520, 140, 1360, 765], para: [340, 150, 1400, 787.5] },
    fx: 1300, veu: 'esquerda',
  },
  {
    id: 'chocolates', sala: 4, telas: 1.8, img: '06-chocolates',
    cam: { de: [380, 230, 1180, 663.75], para: null },
    fx: 960, veu: 'pe',
  },
  {
    // a cafeteria: termina inteira, que é o que a moldura do fecho mostra
    id: 'cafeteria', sala: 5, telas: 1.8, img: '07-cafeteria',
    cam: { de: [300, 200, 1320, 742.5], para: null },
    fx: 960, veu: 'pe', fade: 0.04,
  },
  {
    // o fecho: a câmera se afasta até a mesa virar um quadro na mesma galeria
    id: 'visite', sala: 6, telas: 2.1, segura: 0.55,
    img: '08-fecho', retrato: '08-fecho-retrato',
    cam: { de: 'fecho', para: null },
    topo: 'para',
  },
];

export const FADE_PADRAO = 0.16;
