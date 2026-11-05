// "2022-03-09" -> "09/03/2022"
export const formatarData = (iso) => (iso ? iso.split('-').reverse().join('/') : '—')

// 3.5 -> "3,5"; vazio -> "—"
export const formatarNota = (n) => (n == null ? '—' : n.toFixed(1).replace('.', ','))

// "2020-05-15" -> "6+ anos de trabalho"
export function tempoDeTrabalho(iso) {
  if (!iso) return ''
  const anos = Math.floor(
    (Date.now() - new Date(iso + 'T00:00:00')) / (1000 * 60 * 60 * 24 * 365.25)
  )
  return anos >= 1 ? `${anos}+ anos de trabalho` : 'Menos de 1 ano de trabalho'
}