import { useMemo, useState } from 'react'
import { carregarFeedbacks, useDados } from '../../../utils/dados'
import { formatarData } from '../../../utils/formatarData'
import { Aviso } from '../../../components/Avisos/Avisos'

const POR_PAGINA = 20

function descricao(f) {
  if (f.tipo === 'solicitacao') {
    return f.fui_criador ? `Solicitou feedback a ${f.com}` : `Feedback solicitado por ${f.com}`
  }
  return f.fui_criador ? `Enviado para ${f.com}` : `Recebido de ${f.com}`
}

export default function AbaFeedbacks({ idColaborador }) {
  const { dados, carregando, erro } = useDados(
    () => carregarFeedbacks(idColaborador).then((lista) => lista ?? []),
    idColaborador
  )

  if (carregando) return <Aviso>Carregando feedbacks...</Aviso>
  if (erro) return <Aviso>{erro}</Aviso>
  return <FeedbacksView feedbacks={dados} />
}

export function FeedbacksView({ feedbacks }) {
  const [assunto, setAssunto] = useState('')
  const [limite, setLimite] = useState(POR_PAGINA)

  const assuntos = useMemo(
    () => [...new Set(feedbacks.map((f) => f.assunto).filter(Boolean))].sort(),
    [feedbacks]
  )
  const filtrados = useMemo(
    () => feedbacks.filter((f) => !assunto || f.assunto === assunto),
    [feedbacks, assunto]
  )

  if (feedbacks.length === 0) return <Aviso>Nenhum feedback registrado para este colaborador.</Aviso>

  return (
    <section className="card">
      <div className="fb-topo">
        <h2>Histórico de feedbacks</h2>
        <label className="seletor">
          Assunto
          <select value={assunto} onChange={(e) => { setAssunto(e.target.value); setLimite(POR_PAGINA) }}>
            <option value="">Todos ({feedbacks.length})</option>
            {assuntos.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>

      <ul className="fb-lista">
        {filtrados.slice(0, limite).map((f) => (
          <li key={f.id}>
            <details>
              <summary>
                <div>
                  <strong>{f.assunto || 'Sem assunto'}</strong>
                  <small>{descricao(f)}</small>
                </div>
                <div className="fb-meta">
                  <small>{formatarData(f.data)}</small>
                  {f.notas.length > 0 && <span className="tag tag--info">{f.notas.length} anotação(ões)</span>}
                </div>
              </summary>

              {f.notas.length === 0 ? (
                <p className="sem-dados">Sem anotações neste feedback.</p>
              ) : (
                f.notas.map((n, i) => (
                  <div key={i} className="fb-nota">
                    <small>{n.autor} · {formatarData(n.data)}</small>
                    <p className="texto-longo">{n.texto}</p>
                  </div>
                ))
              )}
            </details>
          </li>
        ))}
      </ul>

      {limite < filtrados.length && (
        <button className="btn-mais" onClick={() => setLimite(limite + POR_PAGINA)}>
          Mostrar mais ({filtrados.length - limite} restantes)
        </button>
      )}
    </section>
  )
}