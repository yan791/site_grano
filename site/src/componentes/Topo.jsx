import { LINKS } from '../dados/grano.js'
import Marca from './Marca.jsx'

// Logo no centro e o menu dividido dos dois lados, como na referência
export default function Topo() {
  return (
    <header className="topo">
      <nav className="topo__links" aria-label="Atalhos">
        <a href={LINKS.ifood} target="_blank" rel="noopener">
          Cardápio
        </a>
        <a href={LINKS.mapa} target="_blank" rel="noopener">
          Como chegar
        </a>
      </nav>
      <a className="topo__marca" href="#inicio" aria-label="Grano, voltar ao início">
        <Marca />
      </a>
      <div className="topo__direita">
        <a className="topo__insta" href={LINKS.instagram} target="_blank" rel="noopener">
          Instagram
        </a>
        <a className="botao botao--topo" href={LINKS.ifood} target="_blank" rel="noopener">
          Pedir no iFood
        </a>
      </div>
    </header>
  )
}
