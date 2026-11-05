import * as XLSX from 'xlsx'

const texto = (v) => (v == null ? '' : String(v).trim())

function numero(v) {
  if (v == null || v === '') return null
  const n = Number(String(v).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

// Date do Excel ou texto "2023-01-04 00:00:00.000 -0300" -> "AAAA-MM-DD"
function dataISO(v) {
  if (v instanceof Date) {
    const a = v.getFullYear()
    const m = String(v.getMonth() + 1).padStart(2, '0')
    const d = String(v.getDate()).padStart(2, '0')
    return `${a}-${m}-${d}`
  }
  return texto(v).slice(0, 10)
}

// alguns percentuais perderam o decimal no export: 6885714285714280 -> 68.857
function percentual(v) {
  const n = numero(v)
  if (n == null) return null
  return n > 1000 ? n / 1e14 : n
}

// notas de competência também perderam o decimal: 4125 -> 4.125 (escala de 0 a 5)
function nota5(v) {
  let n = numero(v)
  if (n == null) return null
  while (n > 5) n /= 10
  return n
}

export function lerColaboradores(buffer) {
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true })

  if (!wb.Sheets['ciclo_colaborador']) {
    throw new Error('Aba "ciclo_colaborador" não encontrada na planilha.')
  }

  const ler = (aba) =>
    wb.Sheets[aba] ? XLSX.utils.sheet_to_json(wb.Sheets[aba], { defval: null }) : []

  // ---- ciclos ----
  const ciclos = {}
  for (const c of ler('ciclo')) {
    ciclos[String(c.id)] = {
      nome: texto(c.nome),
      inicio: dataISO(c.data_inicio),
      fim: dataISO(c.data_fim),
    }
  }

  // ---- competências (chave: ciclo|colaborador) ----
  const competencias = {}
  for (const l of ler('ciclo_colaborador_competencia')) {
    const k = `${l.id_ciclo}|${l.id_colaborador}`
    ;(competencias[k] ||= []).push({
      nome: texto(l.nome_ciclo_competencia),
      nota: nota5(l.nota_avaliacao),
      notaFinal: nota5(l.nota_final),
    })
  }

  // ---- avaliações recebidas, contadas por tipo de avaliador ----
  const recebidas = {}
  for (const l of ler('ciclo_colaborador_avaliacao')) {
    const k = `${l.id_ciclo}|${l.id_colaborador_avaliado}`
    const tipos = (recebidas[k] ||= {})
    const tipo = texto(l.tipo_avaliador_nome)
    tipos[tipo] = (tipos[tipo] ?? 0) + 1
  }

  // ---- nine box (chave: id da linha de ciclo_colaborador) ----
  // A aba tem linhas quebradas por quebras de linha nas observações;
  // só valem as linhas cujo id_ciclo_colaborador é um número.
  const nineBox = {}
  for (const l of ler('ciclo_colaborador_nine_box')) {
    const chave = texto(l.id_ciclo_colaborador)
    if (!/^\d+$/.test(chave)) continue
    nineBox[chave] = {
      posicao: texto(l.nome_posicao_calibrado).replace('Contibuição', 'Contribuição'),
      finalidade: texto(l.finalidade),
      observacoes: texto(l.observacoes),
      pdi: texto(l.informacoes_pdi),
    }
  }

  // ---- colaborador x ciclo ----
  const porColab = {}
  const vistos = new Set()

  for (const l of ler('ciclo_colaborador')) {
    const idColab = String(l.id_colaborador)
    const idCiclo = String(l.id_ciclo)
    const chave = `${idCiclo}|${idColab}`

    if (vistos.has(chave)) continue // linha duplicada: mantém a primeira
    vistos.add(chave)

    const ciclo = ciclos[idCiclo] ?? { nome: `Ciclo ${idCiclo}`, inicio: '', fim: '' }

    const c = (porColab[idColab] ||= {
      id: idColab,
      nome: texto(l.colaborador_nome),
      email: texto(l.colaborador_email),
      matricula: texto(l.colaborador_matricula),
      ativo: texto(l.colaborador_status_atual) === 'A',
      dataAdmissao: dataISO(l.colaborador_data_admissao),
      avaliacoes: [],
    })

    c.avaliacoes.push({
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
      pctVertical: percentual(l.percentual_vertical),
      pctHorizontal: percentual(l.percentual_horizontal),
      pctFinal: percentual(l.percentual_final),
      competencias: competencias[chave] ?? [],
      recebidas: recebidas[chave] ?? {},
      nineBox: nineBox[String(l.id)] ?? null,
    })
  }

  // dados "atuais" = ciclo mais recente; avaliações do mais novo para o mais antigo
  return Object.values(porColab)
    .map((c) => {
      c.avaliacoes.sort((a, b) => b.inicio.localeCompare(a.inicio))
      const atual = c.avaliacoes[0]
      return {
        ...c,
        unidade: atual.unidade,
        area: atual.area,
        cargo: atual.cargo,
        nivel: atual.nivel,
        lider: atual.lider,
      }
    })
    .sort((a, b) => a.nome.localeCompare(b.nome))
}