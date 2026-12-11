import { useEffect, useRef } from 'react'
import { CAPA } from '../dados/grano.js'
import { statusAgora } from './status.js'
import { paralaxe } from '../rolagem.js'

// Capa: a fachada à noite em tela cheia, título centralizado.
// A capa sobe mais devagar que a página e a seção creme passa por cima dela.
export default function Capa() {
  const raiz = useRef(null)
  const foto = useRef(null)
  const conteudo = useRef(null)
  const status = statusAgora()

  useEffect(() => {
    const tira = [paralaxe(foto.current, raiz.current, 0.42), paralaxe(conteudo.current, raiz.current, 0.3)]
    return () => tira.forEach((f) => f())
  }, [])

  return (
    <section className="capa" ref={raiz} aria-labelledby="capa-titulo">
      <div className="capa__foto" ref={foto}>
        <picture>
          <source media="(max-width: 760px)" srcSet={CAPA.foto.celular} />
          <img src={CAPA.foto.grande} alt={CAPA.foto.alt} fetchPriority="high" decoding="async" />
        </picture>
      </div>
      <div className="capa__veu" aria-hidden="true" />

      <div className="capa__conteudo" ref={conteudo}>
        <h1 className="capa__titulo" id="capa-titulo" aria-label={`${CAPA.manuscrita} ${CAPA.titulo}`}>
          <span className="manuscrita capa__manuscrita">{CAPA.manuscrita}</span>{' '}
          <span className="capa__nome">
            {/* cada palavra inteira numa linha; as letras sobem uma a uma */}
            {CAPA.titulo.split(' ').map((palavra, p, todas) => {
              const antes = todas.slice(0, p).join('').length + p
              return (
                <span className="capa__palavra" key={p}>
                  {[...palavra].map((l, k) => (
                    <span className="capa__letra" key={k} style={{ '--i': antes + k }}>
                      {l}
                    </span>
                  ))}
                </span>
              )
            })}
          </span>
        </h1>
        <p className="capa__texto">{CAPA.texto}</p>
        <p className="capa__detalhe">
          <span aria-hidden="true">•</span>
          <span className={status.aberto ? 'capa__aberto' : ''}>{status.texto}</span>
          <span aria-hidden="true">•</span>
        </p>
      </div>
    </section>
  )
}
