import { Link, useParams } from 'react-router-dom'
import { useColaboradores } from '../../context/ColaboradoresContext'

export default function Colaborador() {
  const { id } = useParams()
  const { colaboradores, carregando } = useColaboradores()

  if (carregando) return <p style={{ padding: 40 }}>Carregando...</p>

  const colaborador = colaboradores.find((c) => c.id === id)
  if (!colaborador) {
    return (
      <p style={{ padding: 40 }}>
        Colaborador não encontrado. <Link to="/">Voltar</Link>
      </p>
    )
  }

  return (
    <main style={{ padding: 40 }}>
      <Link to="/">← Voltar</Link>
      <h1>{colaborador.nome}</h1>
      <p>{colaborador.cargo} · {colaborador.area}</p>
    </main>
  )
}