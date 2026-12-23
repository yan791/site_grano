import { useEffect, useState } from 'react'
import { HORARIOS, DATAS_ESPECIAIS } from '../dados/grano.js'

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const DIA_MS = 864e5
const ESPECIAIS = new Map(DATAS_ESPECIAIS.map((e) => [e.data, e]))

// Hoje em Maceió: meia-noite do dia (em UTC, para somar dias sem fuso no meio) e a hora em decimal
function agoraEmMaceio(data = new Date()) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Maceio',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(data)
  const pega = (t) => Number(partes.find((p) => p.type === t).value)
  return {
    dia0: Date.UTC(pega('year'), pega('month') - 1, pega('day')),
    hora: pega('hour') + pega('minute') / 60,
  }
}

// [abre, fecha] do dia, ou null se fechado; a data especial vale mais que a semana
function horasDoDia(meiaNoite) {
  const dia = new Date(meiaNoite)
  const especial = ESPECIAIS.get(dia.toISOString().slice(0, 10))
  return especial ? especial.horas : (HORARIOS[dia.getUTCDay()] ?? null)
}

export const h = (n) => `${Math.floor(n)}h${n % 1 ? String(Math.round((n % 1) * 60)).padStart(2, '0') : ''}`

// titulo e detalhe separados para a barra do celular; texto junto para a capa.
// "Aberto agora · até 20h", "Fechado · abre hoje às 7h", "Fechado · abre amanhã às 7h"
export function statusAgora(data) {
  const { dia0, hora } = agoraEmMaceio(data)
  const hoje = horasDoDia(dia0)
  let s
  if (hoje && hora >= hoje[0] && hora < hoje[1]) s = { aberto: true, titulo: 'Aberto agora', detalhe: `até ${h(hoje[1])}` }
  else if (hoje && hora < hoje[0]) s = { aberto: false, titulo: 'Fechado', detalhe: `abre hoje às ${h(hoje[0])}` }
  else {
    s = { aberto: false, titulo: 'Fechado', detalhe: '' }
    for (let i = 1; i <= 14; i++) {
      const dia = dia0 + i * DIA_MS
      const horas = horasDoDia(dia)
      if (!horas) continue
      const quando = i === 1 ? 'amanhã' : DIAS[new Date(dia).getUTCDay()]
      s.detalhe = `abre ${quando} às ${h(horas[0])}`
      break
    }
  }
  return { ...s, texto: s.detalhe ? `${s.titulo} · ${s.detalhe}` : s.titulo }
}

// O status muda sozinho com a página aberta (passa das 20h, vira o dia)
export function useStatus() {
  const [status, setStatus] = useState(() => statusAgora())
  useEffect(() => {
    const id = setInterval(() => {
      setStatus((antes) => {
        const agora = statusAgora()
        return agora.texto === antes.texto ? antes : agora
      })
    }, 30_000)
    return () => clearInterval(id)
  }, [])
  return status
}

// Datas especiais de hoje em diante, dentro do prazo, para avisar no rodapé
export function proximasEspeciais(dias = 21, data) {
  const { dia0 } = agoraEmMaceio(data)
  return DATAS_ESPECIAIS.filter((e) => {
    const t = Date.parse(e.data)
    return t >= dia0 && t <= dia0 + dias * DIA_MS
  })
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((e) => {
      const [, mes, dia] = e.data.split('-')
      return {
        ...e,
        quando: `${dia}/${mes}`,
        horario: e.horas ? `${h(e.horas[0])} às ${h(e.horas[1])}` : 'Fechado',
      }
    })
}

export { DIAS }
