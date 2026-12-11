// Logotipo provisório: "Grano" em Signika até chegar o vetor oficial.
export default function Marca({ className = '' }) {
  return (
    <span className={`marca ${className}`} aria-label="Grano, padaria e restaurante">
      <span className="marca__nome" aria-hidden="true">Grano</span>
      <span className="marca__desc" aria-hidden="true">Padaria &amp; Restaurante</span>
    </span>
  )
}

// Destaca a palavra entre *asteriscos*
export function Texto({ t }) {
  return t.split(/(\*[^*]+\*)/).map((s, i) =>
    s.startsWith('*') ? (
      <em className="destaque" key={i}>
        {s.slice(1, -1)}
      </em>
    ) : (
      s
    ),
  )
}
