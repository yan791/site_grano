import { useEffect, useRef } from 'react'
import { revelar } from '../rolagem.js'
import Fotos from './Fotos.jsx'

// Seção creme da referência: aba no meio da borda de cima, texto à esquerda,
// duas fotos em pé lado a lado à direita.
export default function Secao({ s }) {
  const raiz = useRef(null)

  useEffect(() => revelar(raiz.current), [])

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
        <Fotos fotos={s.fotos} nome={s.titulo} />
      </div>
    </section>
  )
}
