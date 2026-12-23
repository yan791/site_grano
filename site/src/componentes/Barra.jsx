import { useEffect, useState } from 'react'
import { LINKS } from '../dados/grano.js'
import { useStatus } from './status.js'
import { motor } from '../motor.js'

// Barra fixa no pé da tela, só no celular: aberto/fechado e "Como chegar" sempre à mão.
// O iFood já fica no topo. A barra aparece depois da capa e some quando chega a faixa
// do fim, que tem os mesmos botões.
export default function Barra() {
  const status = useStatus()
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const celular = matchMedia('(max-width: 760px)')
    const capa = document.querySelector('.capa')
    const faixa = document.querySelector('.faixa')
    let atual = false
    return motor.ouvir(() => {
      const vh = window.innerHeight
      const agora =
        celular.matches &&
        capa.getBoundingClientRect().bottom < vh * 0.4 &&
        faixa.getBoundingClientRect().top > vh * 0.85
      if (agora !== atual) {
        atual = agora
        setVisivel(agora)
      }
    })
  }, [])

  return (
    <nav className={`barra${visivel ? ' barra--visivel' : ''}`} aria-label="Atalhos" inert={!visivel}>
      <p className={`barra__status${status.aberto ? ' barra__status--aberto' : ''}`}>
        <strong>{status.titulo}</strong>
        {status.detalhe && <span>{status.detalhe}</span>}
      </p>
      <a className="botao botao--claro barra__botao" href={LINKS.mapa} target="_blank" rel="noopener">
        Como chegar
      </a>
    </nav>
  )
}
