import { useEffect, useRef } from 'react'
import { paralaxe, revelar } from '../rolagem.js'

// Seção creme da referência: aba no meio da borda de cima, texto à esquerda,
// duas fotos em pé lado a lado à direita.
export default function Secao({ s }) {
  const raiz = useRef(null)
  const molduras = useRef([])
  const fotos = useRef([])

  useEffect(() => {
    const tira = [revelar(raiz.current)]
    fotos.current.forEach((f, i) => {
      // as duas fotos correm em ritmos diferentes dentro da moldura
      tira.push(paralaxe(f, molduras.current[i], i ? 0.1 : 0.05, { escala: 1.14 }))
    })
    return () => tira.forEach((f) => f())
  }, [])

  return (
    <section className="papel" ref={raiz} id={s.id} aria-labelledby={`${s.id}-titulo`}>
      <span className="papel__aba" aria-hidden="true" />
      <div className="papel__grade">
        <div className="papel__texto">
          <p className="manuscrita papel__manuscrita">{s.manuscrita}</p>
          <h2 className="papel__titulo" id={`${s.id}-titulo`}>
            {s.titulo}
          </h2>
          <span className="papel__filete" aria-hidden="true" />
          <p className="papel__paragrafo">{s.texto}</p>
          <a className="papel__link" href={s.link.href} target="_blank" rel="noopener">
            {s.link.texto}
          </a>
        </div>
        <div className="papel__fotos">
          {s.fotos.map((f, i) => (
            <figure
              className="papel__foto"
              key={f.src}
              style={{ '--i': i }}
              ref={(el) => (molduras.current[i] = el)}
            >
              <img
                ref={(el) => (fotos.current[i] = el)}
                src={f.src}
                alt={f.alt}
                loading="lazy"
                decoding="async"
                width="900"
                height="1350"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
