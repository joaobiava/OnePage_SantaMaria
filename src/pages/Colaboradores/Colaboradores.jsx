import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronRight } from 'lucide-react'
import { useColaboradores } from '../../context/ColaboradoresContext'
import './Colaboradores.css'

const POR_PAGINA = 50

// "João" -> "joao"
const normalizar = (t) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// "2022-03-09" -> "09/03/2022"
const formatarData = (iso) => (iso ? iso.split('-').reverse().join('/') : '—')

export default function Colaboradores() {
  const { colaboradores, carregando, erro } = useColaboradores()

  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('ativos')
  const [area, setArea] = useState('')
  const [unidade, setUnidade] = useState('')
  const [de, setDe] = useState('')
  const [ate, setAte] = useState('')
  const [limite, setLimite] = useState(POR_PAGINA)

  const areas = useMemo(
    () => [...new Set(colaboradores.map((c) => c.area).filter(Boolean))].sort(),
    [colaboradores]
  )
  const unidades = useMemo(
    () => [...new Set(colaboradores.map((c) => c.unidade).filter(Boolean))].sort(),
    [colaboradores]
  )

  const filtrados = useMemo(() => {
    const termo = normalizar(busca)
    return colaboradores.filter((c) => {
      if (status === 'ativos' && !c.ativo) 
        return false
      if (status === 'inativos' && c.ativo) 
        return false
      if (area && c.area !== area) 
        return false
      if (unidade && c.unidade !== unidade) 
        return false
      if (de && c.dataAdmissao < de) 
        return false
      if (ate && c.dataAdmissao > ate) 
        return false
      if (termo) {
        const alvo = normalizar(`${c.nome} ${c.cargo} ${c.email} ${c.matricula}`)
        if (!alvo.includes(termo)) 
          return false
      }
      return true
    })
  }, [colaboradores, busca, status, area, unidade, de, ate])

  // qualquer mudança de filtro volta para a primeira página
  const mudar = (setter) => (e) => {
    setter(e.target.value)
    setLimite(POR_PAGINA)
  }

  function limpar() {
    setBusca('')
    setStatus('ativos')
    setArea('')
    setUnidade('')
    setDe('')
    setAte('')
    setLimite(POR_PAGINA)
  }

  return (
    <main className="lista-page">
      <header className="lista-topo">
        <h1>Colaboradores</h1>
      </header>

      {carregando && <p className="vazio">Carregando colaboradores...</p>}
      {erro && <p className="erro">{erro}</p>}

      {!carregando && !erro && (
        <>
          <section className="filtros">
            <div className="campo-busca">
              <Search size={18} />
              <input
                placeholder="Buscar por nome, cargo, e-mail ou matrícula..."
                value={busca}
                onChange={mudar(setBusca)}
              />
            </div>

            <label>Status
              <select value={status} onChange={mudar(setStatus)}>
                <option value="todos">Todos</option>
                <option value="ativos">Ativos</option>
                <option value="inativos">Inativos</option>
              </select>
            </label>

            <label>Unidade
              <select value={unidade} onChange={mudar(setUnidade)}>
                <option value="">Todas</option>
                {unidades.map((u) => <option key={u}>{u}</option>)}
              </select>
            </label>

            <label>Área
              <select value={area} onChange={mudar(setArea)}>
                <option value="">Todas</option>
                {areas.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>

            <div className='filtro-periodo'>
              <label>Admitido de
                <input type="date" value={de} onChange={mudar(setDe)} />
              </label>

              <label>Admitido até
                <input type="date" value={ate} onChange={mudar(setAte)} />
              </label>
            </div>

            <button className="btn-limpar" onClick={limpar}>Limpar</button>
          </section>

          <p className="contagem">
            {filtrados.length} de {colaboradores.length} colaboradores
          </p>

          <ul className="lista">
            {filtrados.slice(0, limite).map((c) => (
              <li key={c.id}>
                <Link to={`/colaborador/${c.id}`} className="item">
                  <div className="item-principal">
                    <strong>{c.nome}</strong>
                    <span>{c.email ? c.email : 'Não possui email'}</span>
                    <span>{c.cargo || '—'}</span>
                  </div>
                  <div className="item-info">
                    <span>{c.area || '—'}</span>
                    <small>{c.unidade}</small>
                  </div>
                  <div className="item-info">
                    <small>Admissão</small>
                    <span>{formatarData(c.dataAdmissao)}</span>
                  </div>
                  <span className={`tag ${c.ativo ? 'tag--ativo' : 'tag--inativo'}`}>
                    {c.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                  <ChevronRight size={20} />
                </Link>
              </li>
            ))}
          </ul>

          {filtrados.length === 0 && (
            <p className="vazio">Nenhum colaborador com esses filtros.</p>
          )}

          {limite < filtrados.length && (
            <button className="btn-mais" onClick={() => setLimite(limite + POR_PAGINA)}>
              Mostrar mais ({filtrados.length - limite} restantes)
            </button>
          )}
        </>
      )}
    </main>
  )
}