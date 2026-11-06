export function Progresso({ valor }) {
  return (
    <div className="progresso">
      <div className="barra">
        <div className="barra-preenchida" style={{ width: `${valor ?? 0}%` }} />
      </div>
      <span>{valor == null ? '—' : `${Math.round(valor)}%`}</span>
    </div>
  )
}