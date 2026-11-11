// "2022-03-09" -> "09/03/2022"
export function formatarData(valor) {
  if (!valor) return '—'

  // Garante que o valor seja tratado como texto
  const data = String(valor)

  // Caso esteja no formato ISO: 2022-03-09
  if (data.includes('-')) {
    return data.slice(0, 10).split('-').reverse().join('/')
  }

  return data
}

// 3.5 -> "3,5"; vazio -> "—"
export const formatarNota = (n) =>
  (n == null ? '—' : Number(n).toFixed(1).replace('.', ','))

// "2020-05-15" -> "6+ anos de trabalho"
export function tempoDeTrabalho(iso) {
  if (!iso) return ''

  const data = new Date(`${iso}T00:00:00`)

  if (Number.isNaN(data.getTime())) {
    return '—'
  }

  const anos = Math.floor(
    (Date.now() - data.getTime()) /
    (1000 * 60 * 60 * 24 * 365.25)
  )

  return anos >= 1
    ? `${anos}+ anos de trabalho`
    : 'Menos de 1 ano de trabalho'
}