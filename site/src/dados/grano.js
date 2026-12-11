// Dados reais da Grano (bio do Instagram @granomaceio, vista em 07/12/2026)
export const LINKS = {
  ifood:
    'https://www.ifood.com.br/delivery/maceio-al/grano-padaria-ponta-verde/d6dd6215-327e-4b4f-8ca6-466341755d58',
  mapa: 'https://maps.app.goo.gl/xj1biJfy2oPimYdG6',
  instagram: 'https://www.instagram.com/granomaceio/',
}

export const ENDERECO = 'R. Valdo Omena, 101 · Ponta Verde, Maceió'

// 0 = domingo. Horas em decimal, horário de Maceió.
export const HORARIOS = {
  0: [7, 14],
  1: [7, 20],
  2: [7, 20],
  3: [7, 20],
  4: [7, 20],
  5: [7, 20],
  6: [7, 20],
}

export const HORARIO_TEXTO = [
  ['Seg a sáb', '7h às 20h'],
  ['Domingo', '7h às 14h'],
]

// Capa (topo do site), no esquema da referência: manuscrita dourada, título grande em serifa
export const CAPA = {
  manuscrita: 'O pão de cada dia na',
  titulo: 'Ponta Verde',
  texto: 'Padaria, restaurante e empório em Maceió',
  foto: { grande: 'capa/fachada.webp', celular: 'capa/fachada-m.webp', alt: 'Fachada da Grano Padaria à noite, com o letreiro aceso' },
}

// Seções creme: texto à esquerda, duas fotos em pé à direita
export const SECOES = [
  {
    id: 'da-cozinha',
    manuscrita: 'Feito aqui',
    titulo: 'Da padaria para a mesa',
    texto:
      'Do café da manhã ao jantar, com pão feito aqui todo dia. Torradas, massas folhadas e pratos da casa saem da nossa cozinha direto para a sua mesa.',
    link: { texto: 'Ver o cardápio', href: LINKS.ifood },
    fotos: [
      { src: 'pares/torrada.webp', alt: 'Torrada com ovo frito e bacon, com pimenta moída na hora caindo sobre o prato' },
      { src: 'pares/torta.webp', alt: 'Torta folhada dourada servida com torradas e uma taça de vinho branco' },
    ],
  },
  {
    id: 'a-casa',
    manuscrita: 'Na Ponta Verde',
    titulo: 'Uma casa para ficar',
    texto:
      'A vitrine de pães logo na entrada, café na mesa e um salão para quem quer ficar mais um pouco. De segunda a sábado, das 7h às 20h. Domingo, das 7h às 14h.',
    link: { texto: 'Como chegar', href: LINKS.mapa },
    fotos: [
      { src: 'pares/salao.webp', alt: 'Salão da Grano com a estante de pães e as mesas' },
      { src: 'pares/letreiro.webp', alt: 'Letreiro Grano Padaria na parede, iluminado por spots' },
    ],
  },
]

// Faixa de foto em largura total, perto do fim
export const FAIXA = {
  manuscrita: 'Venha nos visitar',
  titulo: 'Sua mesa está posta',
  foto: { src: 'faixa/lounge.webp', alt: 'Lounge da Grano com poltronas de couro e mesas de madeira' },
}
