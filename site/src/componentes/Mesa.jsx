import { useEffect, useRef } from 'react'
import { paralaxe } from '../rolagem.js'

// Faixa de mesa escura entre as seções creme, com farinha espalhada
export default function Mesa({ variante = 1 }) {
  const raiz = useRef(null)
  const a = useRef(null)
  const b = useRef(null)
  useEffect(() => {
    const tira = [paralaxe(a.current, raiz.current, -0.12), paralaxe(b.current, raiz.current, 0.08)]
    return () => tira.forEach((f) => f())
  }, [])
  return (
    <div className={`mesa-faixa mesa-faixa--${variante}`} ref={raiz} aria-hidden="true">
      <img className="mesa-faixa__farinha mesa-faixa__farinha--a" ref={a} src="textura/farinha-1.webp" alt="" loading="lazy" />
      <img className="mesa-faixa__farinha mesa-faixa__farinha--b" ref={b} src="textura/farinha-2.webp" alt="" loading="lazy" />
    </div>
  )
}
