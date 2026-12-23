// O que o build põe no <head>, montado a partir dos dados da Grano:
//  - a foto e o endereço que aparecem quando o link é enviado no WhatsApp/Instagram
//  - a ficha para o Google (endereço, horário, Instagram), no formato schema.org
// Os horários saem de HORARIOS e DATAS_ESPECIAIS: mudou lá, muda aqui no próximo build.
import { SITE, NOME, LOCAL, LINKS, HORARIOS, DATAS_ESPECIAIS } from './src/dados/grano.js'

const DIAS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const hora = (n) => `${String(Math.floor(n)).padStart(2, '0')}:${String(Math.round((n % 1) * 60)).padStart(2, '0')}`

function horarios() {
  // dias com o mesmo horário viram um bloco só (segunda a sábado, domingo)
  const blocos = new Map()
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const horas = HORARIOS[d]
    if (!horas) continue
    const chave = horas.join('-')
    if (!blocos.has(chave))
      blocos.set(chave, { '@type': 'OpeningHoursSpecification', dayOfWeek: [], opens: hora(horas[0]), closes: hora(horas[1]) })
    blocos.get(chave).dayOfWeek.push(DIAS[d])
  }
  // fechado, no formato do Google: abre e fecha 00:00
  const hoje = new Date().toISOString().slice(0, 10)
  const especiais = DATAS_ESPECIAIS.filter((e) => e.data >= hoje).map((e) => ({
    '@type': 'OpeningHoursSpecification',
    validFrom: e.data,
    validThrough: e.data,
    opens: e.horas ? hora(e.horas[0]) : '00:00',
    closes: e.horas ? hora(e.horas[1]) : '00:00',
  }))
  return [...blocos.values(), ...especiais]
}

export function metadados() {
  const foto = new URL('og.jpg', SITE).href
  const ficha = {
    '@context': 'https://schema.org',
    '@type': ['Bakery', 'Restaurant'],
    name: NOME,
    url: SITE,
    image: foto,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${LOCAL.rua}, ${LOCAL.bairro}`,
      addressLocality: LOCAL.cidade,
      addressRegion: LOCAL.uf,
      addressCountry: 'BR',
    },
    openingHoursSpecification: horarios(),
    sameAs: [LINKS.instagram],
  }
  const og = (property, content) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' })
  return [
    { tag: 'link', attrs: { rel: 'canonical', href: SITE }, injectTo: 'head' },
    og('og:url', SITE),
    og('og:site_name', NOME),
    og('og:image', foto),
    og('og:image:type', 'image/jpeg'),
    og('og:image:width', '1200'),
    og('og:image:height', '630'),
    og('og:image:alt', 'Fachada da Grano à noite: O pão de cada dia na Ponta Verde'),
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      // "<" escapado para o texto nunca fechar a tag <script> antes da hora
      children: JSON.stringify(ficha).replace(/</g, '\\u003c'),
      injectTo: 'head',
    },
  ]
}
