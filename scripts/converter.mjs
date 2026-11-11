// Converte os .xlsx de dados em JSON que o site carrega sob demanda.
// Uso: npm run converter   (lê ./dados/*.xlsx e grava em ./public/dados/)
import * as XLSX from 'xlsx'
import * as fs from 'fs'
import * as path from 'path'

const ENTRADA = process.env.DADOS ?? 'dados'
const SAIDA = process.env.SAIDA ?? 'public/dados'

// ---------- helpers ----------
const texto = (v) => (v == null ? '' : String(v).trim())
const ehId = (v) => /^\d+$/.test(texto(v)) // linhas quebradas não têm id numérico
const numero = (v) => {
  const n = Number(String(v ?? '').replace(',', '.'))
  return v == null || v === '' || !Number.isFinite(n) ? null : n
}

const data = (v) => {
  if (v == null || v === '') 
    return ''

  // Caso já seja uma data
  if (v instanceof Date) {
    return v.toISOString().slice(0, 10)
  }

  // Caso seja uma data serial do Excel
  if (typeof v === 'number') {
    const dataExcel = new Date(
      Math.round((v - 25569) * 86400 * 1000)
    )

    return dataExcel.toISOString().slice(0, 10)
  }

  // Outros formatos
  return texto(v).slice(0, 10)
}

const pct = (v) => { const n = numero(v); return n == null ? null : Math.max(0, Math.min(100, n)) }

function lerPlanilha(arquivo) {
  console.log(`Lendo ${arquivo}...`)
  const wb = XLSX.read(fs.readFileSync(path.join(ENTRADA, arquivo)), { type: 'buffer' })
  return (aba) => (wb.Sheets[aba] ? XLSX.utils.sheet_to_json(wb.Sheets[aba], { defval: null }) : [])
}

// HTML do feedback -> texto simples (e remove imagens coladas em base64)
function htmlParaTexto(html) {
  return texto(html)
    .replace(/<img[^>]*>/gi, '')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

const gravar = (arq, obj) => {
  fs.mkdirSync(path.dirname(path.join(SAIDA, arq)), { recursive: true })
  fs.writeFileSync(path.join(SAIDA, arq), JSON.stringify(obj))
}
const agrupar = (lista, chave) => {
  const m = {}
  for (const x of lista) (m[chave(x)] ||= []).push(x)
  return m
}

// ================= PDI =================
function converterPdi() {
  const ler = lerPlanilha('pdi.xlsx')
  const programas = Object.fromEntries(ler('pdi').filter((l) => ehId(l.id)).map((l) => [
    String(l.id),
    { nome: texto(l.nome).slice(0, 120), inicio: data(l.data_inicio), fim: data(l.data_final) },
  ]))

  const checkins = agrupar(
    ler('pdi_competencia_acao_checkin').filter((l) => ehId(l.id) && ehId(l.id_origem)),
    (l) => String(l.id_origem)
  )
  const acoes = agrupar(
    ler('pdi_competencia_acao').filter((l) => ehId(l.id) && ehId(l.id_pdi_competencia)),
    (l) => String(l.id_pdi_competencia)
  )
  const competencias = agrupar(
    ler('pdi_competencia').filter((l) => ehId(l.id) && ehId(l.id_pdi_colaborador)),
    (l) => String(l.id_pdi_colaborador)
  )

  const porColab = {}
  for (const pc of ler('pdi_colaborador').filter((l) => ehId(l.id) && ehId(l.id_colaborador))) {
    const prog = programas[String(pc.id_pdi)]
    if (!prog) continue
    const item = {
      programa: prog.nome, inicio: prog.inicio, fim: prog.fim,
      progresso: pct(pc.progresso),
      competencias: (competencias[String(pc.id)] ?? []).map((c) => ({
        nome: texto(c.competencia_nome) || texto(c.tema_livre) || 'Sem título',
        tipo: texto(c.referencia),
        progresso: pct(c.progresso),
        acoes: (acoes[String(c.id)] ?? []).map((a) => ({
          nome: texto(a.nome), descricao: texto(a.descricao),
          inicio: data(a.data_inicio), fim: data(a.data_final),
          progresso: pct(a.progresso),
          checkins: (checkins[String(a.id)] ?? [])
            .map((k) => ({ data: data(k.data), comentario: texto(k.comentario), valor: numero(k.valor) }))
            .sort((x, y) => y.data.localeCompare(x.data)),
        })),
      })),
    }
    ;(porColab[String(pc.id_colaborador)] ||= []).push(item)
  }
  for (const lista of Object.values(porColab)) lista.sort((a, b) => b.inicio.localeCompare(a.inicio))
  gravar('pdi.json', porColab)
  console.log(`  pdi.json: ${Object.keys(porColab).length} colaboradores`)
}

// ================= FEEDBACKS (um arquivo por colaborador) =================
function converterFeedbacks() {
  const ler = lerPlanilha('feedback.xlsx')
  const feedbacks = Object.fromEntries(ler('feedback').filter((l) => ehId(l.id)).map((l) => [
    String(l.id),
    { tipo: texto(l.tipo), assunto: texto(l.assunto), data: data(l.data_inicio) },
  ]))

  // as linhas "quebradas" de feedback_interacao são pedaços de imagens coladas: ignoramos
  const interacoes = agrupar(
    ler('feedback_interacao').filter((l) => ehId(l.id) && ehId(l.id_feedback)),
    (l) => String(l.id_feedback)
  )
  const participantes = agrupar(
    ler('feedback_colaborador').filter((l) => ehId(l.id) && ehId(l.id_feedback)),
    (l) => String(l.id_feedback)
  )

  const porColab = {}
  for (const [idFb, pessoas] of Object.entries(participantes)) {
    const fb = feedbacks[idFb]
    if (!fb) continue
    const notas = (interacoes[idFb] ?? [])
      .map((i) => ({ autor: texto(i.colaborador_nome), data: data(i.data), texto: htmlParaTexto(i.anotacao) }))
      .filter((n) => n.texto)
      .sort((a, b) => a.data.localeCompare(b.data))

    for (const eu of pessoas) {
      const outro = pessoas.find((p) => p !== eu)
      ;(porColab[String(eu.id_colaborador)] ||= []).push({
        id: idFb,
        tipo: fb.tipo, // envio | solicitacao
        fui_criador: String(eu.colaborador_criacao).toUpperCase() === 'TRUE',
        assunto: fb.assunto,
        data: fb.data,
        com: outro ? texto(outro.colaborador_nome) : '',
        notas,
      })
    }
  }
  for (const [id, lista] of Object.entries(porColab)) {
    lista.sort((a, b) => b.data.localeCompare(a.data))
    gravar(`feedbacks/${id}.json`, lista)
  }
  console.log(`  feedbacks/: ${Object.keys(porColab).length} arquivos`)
}

// ================= CLIMA / ENGAJAMENTO (dados anônimos, da empresa toda) =================
function converterClima() {
  const lerForm = lerPlanilha('formulario.xlsx')
  const lerPlano = lerPlanilha('plano-acao.xlsx')

  const formularios = Object.fromEntries(lerForm('formulario').filter((l) => ehId(l.id)).map((l) => [
    String(l.id), { nome: texto(l.nome), inicio: data(l.data_inicio), fim: data(l.data_fim) },
  ]))
  const assuntos = Object.fromEntries(lerForm('formulario_assunto').filter((l) => ehId(l.id)).map((l) => [
    String(l.id), texto(l.nome),
  ]))
  const questoes = Object.fromEntries(lerForm('formulario_questao').filter((l) => ehId(l.id)).map((l) => [
    String(l.id), assuntos[String(l.id_formulario_assunto)] ?? 'Geral',
  ]))

  // só respostas numéricas de 1 a 5 entram na média (valores acima de 5 são outras opções); sem Demografia
  const acc = {} // form -> assunto -> {soma, n, fav}
  for (const r of lerForm('formulario_questao_resposta')) {
    if (!ehId(r.id)) continue
    const v = numero(r.resposta)
    if (v == null || v < 1 || v > 5) continue
    const assunto = questoes[String(r.id_formulario_questao)]
    if (!assunto || assunto === 'Demografia') continue
    const a = ((acc[String(r.id_formulario)] ||= {})[assunto] ||= { soma: 0, n: 0, fav: 0 })
    a.soma += v; a.n += 1; if (v >= 4) a.fav += 1
  }

  const pesquisas = Object.entries(acc).map(([id, porAssunto]) => {
    const lista = Object.entries(porAssunto).map(([nome, a]) => ({
      nome, respostas: a.n, media: +(a.soma / a.n).toFixed(2), favoravel: +((a.fav / a.n) * 100).toFixed(1),
    }))
    const n = lista.reduce((s, x) => s + x.respostas, 0)
    const soma = Object.values(porAssunto).reduce((s, a) => s + a.soma, 0)
    const fav = Object.values(porAssunto).reduce((s, a) => s + a.fav, 0)
    return {
      id, ...(formularios[id] ?? { nome: `Pesquisa ${id}`, inicio: '', fim: '' }),
      respostas: n, media: +(soma / n).toFixed(2), favoravel: +((fav / n) * 100).toFixed(1),
      assuntos: lista.sort((a, b) => b.media - a.media),
    }
  }).sort((a, b) => b.inicio.localeCompare(a.inicio))

  const planos = lerPlano('plano_acao_acao')
    .filter((l) => ehId(l.id)) // pula cabeçalho repetido e linhas quebradas
    .map((l) => ({
      id: String(l.id), pesquisaId: String(l.id_formulario),
      pesquisa: formularios[String(l.id_formulario)]?.nome ?? `Pesquisa ${l.id_formulario}`,
      titulo: texto(l.titulo), descricao: texto(l.descricao),
      inicio: data(l.data_inicio), fim: data(l.data_fim),
      situacao: texto(l.situacao), progresso: pct(l.progresso),
    }))

  gravar('clima.json', { pesquisas, planos })
  console.log(`  clima.json: ${pesquisas.length} pesquisas, ${planos.length} ações`)
}

// ================= AVALIAÇÃO DE DESEMPENHO =================

function nota5(v) {
  let n = numero(v)

  if (n == null) return null

  while (n > 5) {
    n /= 10
  }

  return n
}

function percentualAvd(v) {
  const n = numero(v)

  if (n == null) return null

  // Mantém o mesmo tratamento utilizado anteriormente
  // no lerColaboradores.js
  return n > 1000 ? n / 1e14 : n
}

function converterColaboradores() {
  const ler = lerPlanilha('avd.xlsx')

  const ciclos = {}

  for (const c of ler('ciclo')) {
    ciclos[String(c.id)] = {
      nome: texto(c.nome),
      inicio: data(c.data_inicio),
      fim: data(c.data_fim),
    }
  }

  // Competências
  const competencias = {}

  for (const l of ler('ciclo_colaborador_competencia')) {
    const chave = `${l.id_ciclo}|${l.id_colaborador}`

    ;(competencias[chave] ||= []).push({
      nome: texto(l.nome_ciclo_competencia),
      nota: nota5(l.nota_avaliacao),
      notaFinal: nota5(l.nota_final),
    })
  }

  // Avaliações recebidas
  const recebidas = {}

  for (const l of ler('ciclo_colaborador_avaliacao')) {
    const chave =
      `${l.id_ciclo}|${l.id_colaborador_avaliado}`

    const tipos = (recebidas[chave] ||= {})
    const tipo = texto(l.tipo_avaliador_nome)

    tipos[tipo] = (tipos[tipo] ?? 0) + 1
  }

  // Nine Box
  const nineBox = {}

  for (const l of ler('ciclo_colaborador_nine_box')) {
    const chave = texto(l.id_ciclo_colaborador)

    if (!ehId(chave)) continue

    nineBox[chave] = {
      posicao: texto(l.nome_posicao_calibrado)
        .replace('Contibuição', 'Contribuição'),
      finalidade: texto(l.finalidade),
      observacoes: texto(l.observacoes),
      pdi: texto(l.informacoes_pdi),
    }
  }

  // Colaboradores
  const porColaborador = {}
  const vistos = new Set()

  for (const l of ler('ciclo_colaborador')) {
    const idColaborador = String(l.id_colaborador)
    const idCiclo = String(l.id_ciclo)

    const chave = `${idCiclo}|${idColaborador}`

    // Evita avaliações duplicadas
    if (vistos.has(chave)) continue

    vistos.add(chave)

    const ciclo = ciclos[idCiclo] ?? {
      nome: `Ciclo ${idCiclo}`,
      inicio: '',
      fim: '',
    }

    const colaborador =
      (porColaborador[idColaborador] ||= {
        id: idColaborador,
        nome: texto(l.colaborador_nome),
        email: texto(l.colaborador_email),
        matricula: texto(l.colaborador_matricula),
        ativo: texto(l.colaborador_status_atual) === 'A',
        dataAdmissao: data(l.colaborador_data_admissao),
        avaliacoes: [],
      })

    colaborador.avaliacoes.push({
      idCiclo,
      ciclo: ciclo.nome,
      inicio: ciclo.inicio,
      fim: ciclo.fim,

      unidade: texto(l.unidade_nome),
      area: texto(l.area_nome),
      cargo: texto(l.cargo_nome),
      nivel: texto(l.nivel_nome),
      lider: texto(l.nome_lider_atual),

      notaVertical: numero(l.nota_vertical_final),
      notaHorizontal: numero(l.nota_horizontal_final),
      notaFinal: numero(l.nota_final),

      pctVertical: percentualAvd(l.percentual_vertical),
      pctHorizontal: percentualAvd(l.percentual_horizontal),
      pctFinal: percentualAvd(l.percentual_final),

      competencias: competencias[chave] ?? [],
      recebidas: recebidas[chave] ?? {},
      nineBox: nineBox[String(l.id)] ?? null,
    })
  }

  const colaboradores = Object.values(porColaborador)
    .map((colaborador) => {
      colaborador.avaliacoes.sort(
        (a, b) => b.inicio.localeCompare(a.inicio)
      )

      const atual = colaborador.avaliacoes[0]

      return {
        ...colaborador,
        unidade: atual?.unidade ?? '',
        area: atual?.area ?? '',
        cargo: atual?.cargo ?? '',
        nivel: atual?.nivel ?? '',
        lider: atual?.lider ?? '',
      }
    })
    .sort((a, b) => a.nome.localeCompare(b.nome))

  gravar('colaboradores.json', colaboradores)

  console.log(`  colaboradores.json: ${colaboradores.length} colaboradores`)
}

converterColaboradores()
converterPdi()
converterFeedbacks()
converterClima()

console.log('Pronto.')