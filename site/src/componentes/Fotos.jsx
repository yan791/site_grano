import { useEffect, useRef, useState } from 'react'
import { menosMovimento, paralaxe } from '../rolagem.js'

// As fotos da seção. No PC ficam lado a lado; no celular viram uma tira que desliza
// com o dedo, com o mouse (clicar e arrastar), com o touchpad ou pelas setas embaixo.
export default function Fotos({ fotos, nome }) {
  const tira = useRef(null)
  const molduras = useRef([])
  const imagens = useRef([])
  const arrasto = useRef(null)
  const [atual, setAtual] = useState(0)

  useEffect(() => {
    // as duas fotos correm em ritmos diferentes dentro da moldura
    const soltar = imagens.current.map((f, i) => paralaxe(f, molduras.current[i], i ? 0.1 : 0.05, { escala: 1.14 }))
    return () => soltar.forEach((f) => f())
  }, [])

  // posição de rolagem em que a foto i encosta na margem (a última para no fim da tira)
  const posicao = (i) => {
    const t = tira.current
    const x = molduras.current[i].offsetLeft - molduras.current[0].offsetLeft
    return Math.min(x, t.scrollWidth - t.clientWidth)
  }
  const maisPerto = () => {
    const x = tira.current.scrollLeft
    const distancias = fotos.map((_, i) => Math.abs(posicao(i) - x))
    return distancias.indexOf(Math.min(...distancias))
  }
  const irPara = (i) =>
    tira.current.scrollTo({ left: posicao(i), behavior: menosMovimento.matches ? 'auto' : 'smooth' })

  // o dedo já desliza sozinho pelo navegador; aqui é só o mouse
  const pegar = (e) => {
    const t = tira.current
    if (e.pointerType !== 'mouse' || e.button !== 0 || t.scrollWidth <= t.clientWidth) return
    arrasto.current = { x: e.clientX, inicio: t.scrollLeft, foto: maisPerto() }
    t.setPointerCapture(e.pointerId)
    t.classList.add('papel__fotos--arrastando')
  }
  const mover = (e) => {
    if (arrasto.current) tira.current.scrollLeft = arrasto.current.inicio - (e.clientX - arrasto.current.x)
  }
  const largar = (e) => {
    const a = arrasto.current
    if (!a) return
    arrasto.current = null
    const andou = a.x - e.clientX
    // 40px já bastam para passar de foto; menos que isso, volta
    const passo = Math.abs(andou) > 40 ? Math.sign(andou) : 0
    irPara(Math.max(0, Math.min(fotos.length - 1, a.foto + passo)))
    // o encaixe automático só volta depois que a tira chega, senão ela pula
    setTimeout(() => tira.current?.classList.remove('papel__fotos--arrastando'), 600)
  }

  return (
    <div className="papel__galeria">
      <div
        className="papel__fotos"
        ref={tira}
        data-lenis-prevent-horizontal=""
        onScroll={() => setAtual(maisPerto())}
        onPointerDown={pegar}
        onPointerMove={mover}
        onPointerUp={largar}
        onPointerCancel={largar}
      >
        {fotos.map((f, i) => (
          <figure className="papel__foto" key={f.src} style={{ '--i': i }} ref={(el) => (molduras.current[i] = el)}>
            <img
              ref={(el) => (imagens.current[i] = el)}
              src={f.src}
              alt={f.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              width="900"
              height="1350"
            />
          </figure>
        ))}
      </div>
      <div className="papel__setas" role="group" aria-label={`Fotos: ${nome}`}>
        <button type="button" onClick={() => irPara(atual - 1)} disabled={atual === 0} aria-label="Foto anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => irPara(atual + 1)}
          disabled={atual === fotos.length - 1}
          aria-label="Próxima foto"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
