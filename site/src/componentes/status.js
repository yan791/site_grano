import { HORARIOS } from '../dados/grano.js'

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

function agoraEmMaceio(data = new Date()) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Maceio',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(data)
  const pega = (t) => partes.find((p) => p.type === t)?.value
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'))
  const hora = Number(pega('hour')) + Number(pega('minute')) / 60
  return { dia, hora }
}

const h = (n) => `${Math.floor(n)}h${n % 1 ? String(Math.round((n % 1) * 60)).padStart(2, '0') : ''}`

// "Aberto agora · até 20h", "Abre hoje às 7h" ou "Fechado · abre amanhã às 7h"
export function statusAgora(data) {
  const { dia, hora } = agoraEmMaceio(data)
  const [abre, fecha] = HORARIOS[dia]
  if (hora >= abre && hora < fecha) return { aberto: true, texto: `Aberto agora · até ${h(fecha)}` }
  if (hora < abre) return { aberto: false, texto: `Abre hoje às ${h(abre)}` }
  const amanha = (dia + 1) % 7
  return { aberto: false, texto: `Fechado · abre ${amanha === 0 ? 'domingo' : 'amanhã'} às ${h(HORARIOS[amanha][0])}` }
}

export { DIAS }
