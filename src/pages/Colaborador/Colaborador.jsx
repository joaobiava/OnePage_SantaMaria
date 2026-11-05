import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CircleUserRound } from 'lucide-react'
import { useColaboradores } from '../../context/ColaboradoresContext'
import { formatarData, formatarNota, tempoDeTrabalho } from '../../utils/formatarData'
import './Colaborador.css'

const ABAS = [
  { id: 'resumo', label: 'Resumo' },
  { id: 'feedbacks', label: 'Histórico de feedbacks' },
  { id: 'pdi', label: 'PDI' },
  { id: 'desempenho', label: 'Avaliação de desempenho' },
  { id: 'engajamento', label: 'Engajamento e clima' },
]

export default function Colaborador() {
  const { id } = useParams()
  const { colaboradores, carregando } = useColaboradores()
  const [aba, setAba] = useState('resumo')

  if (carregando) return <p className="colab-aviso">Carregando...</p>

  const colab = colaboradores.find((c) => c.id === id)
  if (!colab) {
    return (
      <p className="colab-aviso">
        Colaborador não encontrado. <Link to="/">Voltar para a lista</Link>
      </p>
    )
  }

  return (
    <main className="colab-page">
      <Link to="/" className="voltar">
        <ArrowLeft size={18} /> Voltar para colaboradores
      </Link>

      {/* ---------- cartão do colaborador ---------- */}
      <section className="card perfil">
        <div className="perfil-info">
          <CircleUserRound size={64} strokeWidth={1.5} />
          <div>
            <h1>{colab.nome}</h1>
            <p>{colab.cargo} · {colab.area}</p>
            <small>{colab.unidade}</small>
          </div>
        </div>

        <div className="perfil-admissao">
          <span>Data de Admissão</span>
          <strong>{formatarData(colab.dataAdmissao)}</strong>
          <small>{tempoDeTrabalho(colab.dataAdmissao)}</small>
          <span className={`tag ${colab.ativo ? 'tag--ativo' : 'tag--inativo'}`}>
            {colab.ativo ? 'Ativo' : 'Inativo'}
          </span>
        </div>
      </section>

      {/* ---------- abas ---------- */}
      <nav className="abas">
        {ABAS.map((a) => (
          <button
            key={a.id}
            className={`aba ${aba === a.id ? 'aba--ativa' : ''}`}
            onClick={() => setAba(a.id)}
          >
            {a.label}
          </button>
        ))}
      </nav>

      {aba === 'resumo' && <Resumo colab={colab} />}
      {aba === 'desempenho' && <Desempenho avaliacoes={colab.avaliacoes} />}
      {aba === 'pdi' && <Pdi avaliacoes={colab.avaliacoes} />}
      {(aba === 'feedbacks' || aba === 'engajamento') && (
        <section className="card">
          <p className="sem-dados">Sem dados na planilha atual para esta aba.</p>
        </section>
      )}
    </main>
  )
}

/* ================= RESUMO ================= */
function Resumo({ colab }) {
  const atual = colab.avaliacoes[0]

  return (
    <div className="grade">
      <section className="card">
        <h2>Dados do colaborador</h2>
        <dl className="dados">
          <dt>Líder atual</dt><dd>{colab.lider || '—'}</dd>
          <dt>Nível</dt><dd>{colab.nivel || '—'}</dd>
          <dt>E-mail</dt><dd>{colab.email || '—'}</dd>
          <dt>Matrícula</dt><dd>{colab.matricula || '—'}</dd>
        </dl>
      </section>

      <section className="card">
        <h2>Última avaliação</h2>
        <p className="ciclo-nome">{atual.ciclo}</p>
        <div className="notas">
          <Nota rotulo="Nota final" valor={atual.notaFinal} />
          <Nota rotulo="Vertical" valor={atual.notaVertical} />
          <Nota rotulo="Horizontal" valor={atual.notaHorizontal} />
        </div>
        {atual.nineBox && (
          <p className="nine-resumo">
            Nine box: <strong>{atual.nineBox.posicao}</strong>
            {atual.nineBox.finalidade && ` · ${atual.nineBox.finalidade}`}
          </p>
        )}
      </section>

      <section className="card card--largo">
        <h2>Evolução por ciclo</h2>
        <table className="tabela">
          <thead>
            <tr><th>Ciclo</th><th>Nota final</th><th>Vertical</th><th>Horizontal</th><th>Nine box</th></tr>
          </thead>
          <tbody>
            {colab.avaliacoes.map((a) => (
              <tr key={a.idCiclo}>
                <td>{a.ciclo}</td>
                <td>{formatarNota(a.notaFinal)}</td>
                <td>{formatarNota(a.notaVertical)}</td>
                <td>{formatarNota(a.notaHorizontal)}</td>
                <td>{a.nineBox?.posicao || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

/* ================= AVALIAÇÃO DE DESEMPENHO ================= */
function Desempenho({ avaliacoes }) {
  const [idCiclo, setIdCiclo] = useState(avaliacoes[0].idCiclo)
  const a = avaliacoes.find((x) => x.idCiclo === idCiclo)

  return (
    <div className="grade">
      <section className="card card--largo">
        <label className="seletor">
          Ciclo
          <select value={idCiclo} onChange={(e) => setIdCiclo(e.target.value)}>
            {avaliacoes.map((x) => (
              <option key={x.idCiclo} value={x.idCiclo}>{x.ciclo}</option>
            ))}
          </select>
        </label>

        <div className="notas">
          <Nota rotulo="Nota final" valor={a.notaFinal} />
          <Nota rotulo="Vertical" valor={a.notaVertical} />
          <Nota rotulo="Horizontal" valor={a.notaHorizontal} />
        </div>
        <p className="contexto">
          {a.cargo} · {a.area} · Líder: {a.lider || '—'}
        </p>
      </section>

      <section className="card">
        <h2>Competências</h2>
        {a.competencias.length === 0 ? (
          <p className="sem-dados">Sem competências neste ciclo.</p>
        ) : (
          <ul className="competencias">
            {a.competencias.map((c) => (
              <li key={c.nome}>
                <div className="competencia-topo">
                  <span>{c.nome}</span>
                  <strong>{formatarNota(c.nota)}</strong>
                </div>
                <div className="barra">
                  <div className="barra-preenchida" style={{ width: `${((c.nota ?? 0) / 5) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Avaliações recebidas</h2>
        {Object.keys(a.recebidas).length === 0 ? (
          <p className="sem-dados">Nenhuma avaliação registrada.</p>
        ) : (
          <ul className="recebidas">
            {Object.entries(a.recebidas).map(([tipo, qtd]) => (
              <li key={tipo}><span>{tipo}</span><strong>{qtd}</strong></li>
            ))}
          </ul>
        )}
      </section>

      <section className="card card--largo">
        <h2>Nine box</h2>
        {!a.nineBox ? (
          <p className="sem-dados">Sem nine box neste ciclo.</p>
        ) : (
          <>
            <p>
              <strong>{a.nineBox.posicao || '—'}</strong>
              {a.nineBox.finalidade && <span className="tag tag--info">{a.nineBox.finalidade}</span>}
            </p>
            {a.nineBox.observacoes && <p className="texto-longo">{a.nineBox.observacoes}</p>}
          </>
        )}
      </section>
    </div>
  )
}

/* ================= PDI ================= */
function Pdi({ avaliacoes }) {
  const comPdi = avaliacoes.filter((a) => a.nineBox?.pdi)

  return (
    <div className="grade">
      {comPdi.length === 0 ? (
        <section className="card card--largo">
          <p className="sem-dados">Nenhum PDI registrado para este colaborador.</p>
        </section>
      ) : (
        comPdi.map((a) => (
          <section key={a.idCiclo} className="card card--largo">
            <h2>{a.ciclo}</h2>
            <p className="texto-longo">{a.nineBox.pdi}</p>
          </section>
        ))
      )}
    </div>
  )
}

/* ================= peça reutilizável ================= */
function Nota({ rotulo, valor }) {
  return (
    <div className="nota">
      <span>{rotulo}</span>
      <strong>{formatarNota(valor)}</strong>
      <small>/ 5</small>
    </div>
  )
}