import { horarioEmFrase, horarioEmLista } from '../horario.js'

// Dados reais da Grano (bio do Instagram @granomaceio, vista em 07/12/2026)
export const LINKS = {
  ifood:
    'https://www.ifood.com.br/delivery/maceio-al/grano-padaria-ponta-verde/d6dd6215-327e-4b4f-8ca6-466341755d58',
  mapa: 'https://maps.app.goo.gl/xj1biJfy2oPimYdG6',
  instagram: 'https://www.instagram.com/granomaceio/',
}

// Endereço do site no ar: usado no link de compartilhamento e na ficha para o Google.
// Trocar aqui quando tiver domínio próprio.
export const SITE = 'https://yan791.github.io/site_grano/'
export const NOME = 'Grano Padaria & Restaurante'

export const LOCAL = { rua: 'R. Valdo Omena, 101', bairro: 'Ponta Verde', cidade: 'Maceió', uf: 'AL' }
export const ENDERECO = `${LOCAL.rua} · ${LOCAL.bairro}, ${LOCAL.cidade}`

// 0 = domingo. Horas em decimal, horário de Maceió. null = fechado o dia todo.
// É o único lugar para mudar o horário: capa, textos, rodapé e ficha do Google saem daqui.
export const HORARIOS = {
  0: [7, 14],
  1: [7, 20],
  2: [7, 20],
  3: [7, 20],
  4: [7, 20],
  5: [7, 20],
  6: [7, 20],
}

// Feriados e datas com horário diferente. horas: [abre, fecha] ou null para fechado.
// O aviso de aberto/fechado, o rodapé e a ficha do Google seguem esta lista;
// datas que já passaram são ignoradas sozinhas. Só preencher com o horário confirmado pela Grano.
// Exemplo:
//   { data: '2026-12-24', nome: 'Véspera de Natal', horas: [7, 14] },
//   { data: '2026-12-25', nome: 'Natal', horas: null },
export const DATAS_ESPECIAIS = []

export const HORARIO_TEXTO = horarioEmLista(HORARIOS)

// Capa (topo do site), no esquema da referência: manuscrita dourada, título grande em serifa
export const CAPA = {
  manuscrita: 'O pão de cada dia na',
  titulo: 'Ponta Verde',
  texto: 'Padaria e restaurante em Maceió',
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
      `A vitrine de pães logo na entrada, café na mesa e um salão para quem quer ficar mais um pouco. ${horarioEmFrase(HORARIOS)}`,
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
