import { useMemo, useState } from 'react'
import { carregarClima, useDados } from '../../../utils/dados'
import { formatarData } from '../../../utils/formatarData'
import { Aviso } from '../../../components/Avisos/Avisos'
import { Progresso } from '../../../components/Progresso/Progresso'


const POR_PAGINA = 10
const SITUACOES = {
  finalizado: 'Finalizado',
  em_andamento: 'Em andamento',
  atrasado: 'Atrasado',
  nao_iniciado: 'Não iniciado',
  cancelado: 'Cancelado',
}

export default function AbaClima() {
  const { dados, carregando, erro } = useDados(carregarClima, 'clima')

  if (carregando) return <Aviso>Carregando pesquisas...</Aviso>
  if (erro) return <Aviso>{erro}</Aviso>
  if (!dados) return <Aviso>Sem dados de clima e engajamento.</Aviso>
  return <ClimaView pesquisas={dados.pesquisas} planos={dados.planos} />
}

export function ClimaView({ pesquisas, planos }) {
  const [idPesquisa, setIdPesquisa] = useState(pesquisas[0]?.id ?? '')
  const [filtroPlano, setFiltroPlano] = useState('')
  const [limite, setLimite] = useState(POR_PAGINA)

  const pesquisa = pesquisas.find((p) => p.id === idPesquisa)

  // pesquisas que têm planos de ação (nem todas têm resultados)
  const origens = useMemo(() => {
    const m = new Map()
    planos.forEach((p) => m.set(p.pesquisaId, p.pesquisa))
    return [...m.entries()]
  }, [planos])

  const planosFiltrados = useMemo(
    () => planos.filter((p) => !filtroPlano || p.pesquisaId === filtroPlano),
    [planos, filtroPlano]
  )
  const contagem = useMemo(() => {
    const c = {}
    planosFiltrados.forEach((p) => { c[p.situacao] = (c[p.situacao] ?? 0) + 1 })
    return c
  }, [planosFiltrados])

  return (
    <div className="pilha">
      <p className="aviso-anonimo">
        As pesquisas são anônimas: os números abaixo representam a <strong>empresa toda</strong>,
        não este colaborador nem a área dele.
      </p>

      {pesquisa && (
        <section className="card">
          <div className="fb-topo">
            <h2>Resultados da pesquisa</h2>
            <label className="seletor">
              Pesquisa
              <select value={idPesquisa} onChange={(e) => setIdPesquisa(e.target.value)}>
                {pesquisas.map((p) => (
                  <option key={p.id} value={p.id}>{p.nome} ({p.inicio.slice(0, 4)})</option>
                ))}
              </select>
            </label>
          </div>

          <div className="notas">
            <div className="nota">
              <span>Respostas favoráveis</span>
              <strong>{Math.round(pesquisa.favoravel)}%</strong>
              <small>notas 4 e 5</small>
            </div>
            <div className="nota">
              <span>Média geral</span>
              <strong>{pesquisa.media.toFixed(1).replace('.', ',')}</strong>
              <small>/ 5</small>
            </div>
            <div className="nota">
              <span>Respostas</span>
              <strong>{pesquisa.respostas.toLocaleString('pt-BR')}</strong>
              <small>consideradas</small>
            </div>
          </div>

          <h3 className="subtitulo">Por assunto</h3>
          <ul className="competencias">
            {pesquisa.assuntos.map((a) => (
              <li key={a.nome}>
                <div className="competencia-topo">
                  <span>{a.nome}</span>
                  <strong>{a.media.toFixed(1).replace('.', ',')}</strong>
                </div>
                <div className="barra">
                  <div className="barra-preenchida" style={{ width: `${(a.media / 5) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <div className="fb-topo">
          <h2>Planos de ação</h2>
          <label className="seletor">
            Origem
            <select value={filtroPlano} onChange={(e) => { setFiltroPlano(e.target.value); setLimite(POR_PAGINA) }}>
              <option value="">Todas as pesquisas</option>
              {origens.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </label>
        </div>

        <div className="chips">
          {Object.entries(contagem).map(([s, n]) => (
            <span key={s} className={`tag tag--${s}`}>{SITUACOES[s] ?? s}: {n}</span>
          ))}
        </div>

        <ul className="fb-lista">
          {planosFiltrados.slice(0, limite).map((p) => (
            <li key={p.id}>
              <details>
                <summary>
                  <div>
                    <strong>{p.titulo}</strong>
                    <small>{p.pesquisa} · {formatarData(p.inicio)} a {formatarData(p.fim)}</small>
                  </div>
                  <span className={`tag tag--${p.situacao}`}>{SITUACOES[p.situacao] ?? p.situacao}</span>
                </summary>
                {p.descricao && <p className="texto-longo">{p.descricao}</p>}
                <Progresso valor={p.progresso} />
              </details>
            </li>
          ))}
        </ul>

        {limite < planosFiltrados.length && (
          <button className="btn-mais" onClick={() => setLimite(limite + POR_PAGINA)}>
            Mostrar mais ({planosFiltrados.length - limite} restantes)
          </button>
        )}
      </section>
    </div>
  )
}