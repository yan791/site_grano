// Profundidade na rolagem: cada camada anda num ritmo um pouco diferente da página.
// Nada fica preso na tela; é só deslocamento leve enquanto a página corre.
import { motor } from './motor.js'

const camadas = new Set()
// "reduzir movimento" ligado no aparelho: as camadas ficam paradas no lugar
export const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)')

// alvo: o elemento que se move; base: um elemento que NÃO se move (é ele que é medido)
export function paralaxe(alvo, base, vel, { escala = 1 } = {}) {
  const item = { alvo, base, vel, escala }
  camadas.add(item)
  return () => camadas.delete(item)
}

motor.ouvir(() => {
  const vh = window.innerHeight
  const medidas = []
  // primeiro lê tudo, depois escreve tudo (o navegador não recalcula no meio)
  for (const c of camadas) {
    const r = c.base.getBoundingClientRect()
    if (r.bottom < -vh * 0.6 || r.top > vh * 1.6) continue
    // a foto ampliada só anda até a sobra que tem; passando disso abriria um vão na moldura
    const sobra = c.escala === 1 ? Infinity : (r.height * (c.escala - 1)) / 2
    const y = menosMovimento.matches ? 0 : -(r.top + r.height / 2 - vh / 2) * c.vel
    medidas.push([c, Math.max(-sobra, Math.min(sobra, y)).toFixed(2)])
  }
  for (const [c, y] of medidas) {
    c.alvo.style.transform = c.escala === 1 ? `translate3d(0, ${y}px, 0)` : `translate3d(0, ${y}px, 0) scale(${c.escala})`
  }
})

// Conteúdo que sobe e aparece ao entrar na tela (uma vez só)
let observador
export function revelar(el) {
  if (!observador) {
    observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('visivel')
            observador.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    )
  }
  observador.observe(el)
  return () => observador.unobserve(el)
}
