import { useEffect, useRef } from 'react'
import { FAIXA, LINKS, ENDERECO } from '../dados/grano.js'
import { paralaxe, revelar } from '../rolagem.js'

// Foto do salão em largura total, escurecida, com o convite centralizado
export default function Faixa() {
  const raiz = useRef(null)
  const foto = useRef(null)
  useEffect(() => {
    const tira = [paralaxe(foto.current, raiz.current, 0.18, { escala: 1.2 }), revelar(raiz.current)]
    return () => tira.forEach((f) => f())
  }, [])
  return (
    <section className="faixa" ref={raiz} aria-labelledby="faixa-titulo">
      <div className="faixa__foto">
        <img ref={foto} src={FAIXA.foto.src} alt={FAIXA.foto.alt} loading="lazy" decoding="async" />
      </div>
      <div className="faixa__conteudo">
        <p className="manuscrita faixa__manuscrita">{FAIXA.manuscrita}</p>
        <h2 className="faixa__titulo" id="faixa-titulo">
          {FAIXA.titulo}
        </h2>
        <p className="faixa__endereco">{ENDERECO}</p>
        <div className="botoes faixa__botoes">
          <a className="botao botao--claro" href={LINKS.ifood} target="_blank" rel="noopener">
            Pedir no iFood
          </a>
          <a className="botao botao--linha-clara" href={LINKS.mapa} target="_blank" rel="noopener">
            Como chegar
          </a>
        </div>
      </div>
    </section>
  )
}
