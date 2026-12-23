import { useEffect } from 'react'
import Topo from './componentes/Topo.jsx'
import Capa from './componentes/Capa.jsx'
import Secao from './componentes/Secao.jsx'
import Mesa from './componentes/Mesa.jsx'
import Faixa from './componentes/Faixa.jsx'
import Rodape from './componentes/Rodape.jsx'
import Barra from './componentes/Barra.jsx'
import { SECOES } from './dados/grano.js'
import { ligarMotor, motor } from './motor.js'

export default function App() {
  useEffect(() => {
    ligarMotor()
    const html = document.documentElement
    html.dataset.topo = 'claro'
    // a entrada começa quando a fonte e a foto da capa estão prontas (no máximo 2,5 s)
    const foto = document.querySelector('.capa__foto img')
    const esperaFoto = foto?.decode ? foto.decode().catch(() => {}) : Promise.resolve()
    const limite = new Promise((r) => setTimeout(r, 2500))
    const minimo = new Promise((r) => setTimeout(r, 150))
    Promise.race([Promise.all([document.fonts.ready, esperaFoto, minimo]), limite]).then(() =>
      html.classList.add('pronto'),
    )
    // o topo ganha um fundo escuro assim que a página sai do início
    let rolou = false
    const tira = motor.ouvir(() => {
      const agora = motor.scroll > 40
      if (agora !== rolou) {
        rolou = agora
        html.classList.toggle('rolou', agora)
      }
    })
    const pausa = () => document.body.classList.toggle('pausado', document.hidden)
    document.addEventListener('visibilitychange', pausa)
    return () => {
      tira()
      document.removeEventListener('visibilitychange', pausa)
    }
  }, [])

  return (
    <>
      <a className="pular" href="#principal">
        Pular para o conteúdo
      </a>
      <Topo />
      <main id="principal" tabIndex={-1}>
        <span id="inicio" />
        <Capa />
        <div className="corpo">
          <Secao s={SECOES[0]} />
          <Mesa variante={1} />
          <Secao s={SECOES[1]} />
          <Faixa />
        </div>
      </main>
      <Rodape />
      <Barra />
    </>
  )
}
