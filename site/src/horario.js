// Horários em texto, montados a partir da tabela HORARIOS (0 = domingo; null = fechado o dia todo).
const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1)

// 7 -> "7h", 7.5 -> "7h30"
export const h = (n) => `${Math.floor(n)}h${n % 1 ? String(Math.round((n % 1) * 60)).padStart(2, '0') : ''}`

// junta dias seguidos com o mesmo horário, de segunda a domingo
function blocos(horarios) {
  const lista = []
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const horas = horarios[d] ?? null
    const ultimo = lista.at(-1)
    if (ultimo && String(ultimo.horas) === String(horas)) ultimo.ate = d
    else lista.push({ de: d, ate: d, horas })
  }
  return lista
}

// Para o rodapé: [['Seg a sáb', '7h às 20h'], ['Domingo', '7h às 14h']]
export const horarioEmLista = (horarios) =>
  blocos(horarios).map(({ de, ate, horas }) => [
    maiuscula(de === ate ? NOMES[de] : `${NOMES[de].slice(0, 3)} a ${NOMES[ate].slice(0, 3)}`),
    horas ? `${h(horas[0])} às ${h(horas[1])}` : 'Fechado',
  ])

// Para o texto corrido: "De segunda a sábado, das 7h às 20h. Domingo, das 7h às 14h."
export const horarioEmFrase = (horarios) =>
  blocos(horarios)
    .map(({ de, ate, horas }) => {
      const dias = de === ate ? maiuscula(NOMES[de]) : `De ${NOMES[de]} a ${NOMES[ate]}`
      return `${dias}, ${horas ? `das ${h(horas[0])} às ${h(horas[1])}` : 'fechado'}.`
    })
    .join(' ')
