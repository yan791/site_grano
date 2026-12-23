// Um único laço de quadros para o site inteiro: o Lenis (rolagem suave)
// e cada parte animada rodam no mesmo requestAnimationFrame.
import Lenis from 'lenis'

const ouvintes = new Set()

export const motor = {
  lenis: null,
  scroll: 0,
  velocidade: 0,
  // devolve a função que remove o ouvinte
  ouvir(fn) {
    ouvintes.add(fn)
    return () => ouvintes.delete(fn)
  },
}

export function ligarMotor() {
  if (motor.lenis) return motor.lenis
  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    // quem pede menos movimento no aparelho fica com a rolagem normal, sem suavização
    respectReducedMotion: true,
  })
  motor.lenis = lenis
  const quadro = (t) => {
    lenis.raf(t)
    motor.scroll = lenis.scroll
    motor.velocidade = lenis.velocity
    for (const fn of ouvintes) fn(t)
    requestAnimationFrame(quadro)
  }
  requestAnimationFrame(quadro)
  return lenis
}
