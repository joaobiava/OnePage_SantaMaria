import { carregarPdi, useDados } from '../../../utils/dados'
import { formatarData } from '../../../utils/formatarData'
import { Aviso } from '../../../components/Avisos/Avisos'
import { Progresso } from '../../../components/Progresso/Progresso'

export default function AbaPdi({ idColaborador, avaliacoes }) {
  const { dados, carregando, erro } = useDados(
    () => carregarPdi().then((todos) => todos?.[idColaborador] ?? []),
    idColaborador
  )

  if (carregando) return <Aviso>Carregando PDI...</Aviso>
  if (erro) return <Aviso>{erro}</Aviso>

  // textos de PDI que vieram junto com o nine box das avaliações
  const anotacoes = avaliacoes.filter((a) => a.nineBox?.pdi)
  return <PdiView programas={dados} anotacoes={anotacoes} />
}

export function PdiView({ programas, anotacoes = [] }) {
  if (programas.length === 0 && anotacoes.length === 0) {
    return <Aviso>Nenhum PDI registrado para este colaborador.</Aviso>
  }

  return (
    <div className="pilha">
      {programas.map((p, i) => (
        <section key={i} className="card">
          <div className="pdi-topo">
            <div>
              <h2>{p.programa}</h2>
              <small>{formatarData(p.inicio)} a {formatarData(p.fim)}</small>
            </div>
            <Progresso valor={p.progresso} />
          </div>

          {p.competencias.length === 0 && <p className="sem-dados">Sem competências neste PDI.</p>}

          {p.competencias.map((c, j) => (
            <div key={j} className="pdi-competencia">
              <div className="pdi-comp-topo">
                <strong>{c.nome}</strong>
                {c.tipo === 'tema_livre' && <span className="tag tag--info">Tema livre</span>}
                <Progresso valor={c.progresso} />
              </div>

              <ul className="pdi-acoes">
                {c.acoes.map((a, k) => (
                  <li key={k}>
                    <details>
                      <summary>
                        <span className="pdi-acao-nome">{a.nome || 'Ação sem título'}</span>
                        <span className="pdi-acao-prazo">até {formatarData(a.fim)}</span>
                        <Progresso valor={a.progresso} />
                      </summary>
                      {a.descricao && <p className="texto-longo">{a.descricao}</p>}
                      {a.checkins.length > 0 && (
                        <ul className="checkins">
                          {a.checkins.map((k2, n) => (
                            <li key={n}>
                              <small>
                                {formatarData(k2.data)}
                                {k2.valor != null && ` · ${Math.round(k2.valor)}%`}
                              </small>
                              {k2.comentario && <p>{k2.comentario}</p>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      {anotacoes.length > 0 && (
        <section className="card">
          <h2>Anotações de PDI nas avaliações</h2>
          {anotacoes.map((a) => (
            <div key={a.idCiclo} className="pdi-competencia">
              <strong>{a.ciclo}</strong>
              <p className="texto-longo">{a.nineBox.pdi}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}