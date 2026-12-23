import { LINKS, ENDERECO, HORARIO_TEXTO } from '../dados/grano.js'
import Marca from './Marca.jsx'
import { proximasEspeciais } from './status.js'

export default function Rodape() {
  const especiais = proximasEspeciais()
  return (
    <footer className="rodape">
      <div className="rodape__marca">
        <Marca />
      </div>
      <div className="rodape__bloco">
        <p className="kicker">Endereço</p>
        <p>{ENDERECO}</p>
        <a className="botao botao--linha-clara" href={LINKS.mapa} target="_blank" rel="noopener">
          Como chegar
        </a>
      </div>
      <div className="rodape__bloco">
        <p className="kicker">Horário</p>
        <dl className="rodape__horas">
          {HORARIO_TEXTO.map(([dia, h]) => (
            <div key={dia}>
              <dt>{dia}</dt>
              <dd>{h}</dd>
            </div>
          ))}
        </dl>
        {especiais.length > 0 && (
          <>
            <p className="rodape__aviso">Datas especiais</p>
            <dl className="rodape__horas rodape__especiais">
              {especiais.map((e) => (
                <div key={e.data}>
                  <dt>
                    {e.quando} · {e.nome}
                  </dt>
                  <dd>{e.horario}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
      <div className="rodape__bloco">
        <p className="kicker">Siga e peça</p>
        <a className="botao botao--linha-clara" href={LINKS.instagram} target="_blank" rel="noopener">
          @granomaceio
        </a>
        <a className="botao botao--linha-clara" href={LINKS.ifood} target="_blank" rel="noopener">
          Pedir no iFood
        </a>
      </div>
    </footer>
  )
}
