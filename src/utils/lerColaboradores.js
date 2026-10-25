import * as XLSX from 'xlsx'

const texto = (v) => (v == null ? '' : String(v).trim())

// Date do Excel -> "AAAA-MM-DD"
function dataISO(v) {
  if (v instanceof Date) {
    const a = v.getFullYear()
    const m = String(v.getMonth() + 1).padStart(2, '0')
    const d = String(v.getDate()).padStart(2, '0')
    return `${a}-${m}-${d}`
  }
  return texto(v).slice(0, 10)
}

// recebe o conteúdo do arquivo (ArrayBuffer) e devolve a lista de colaboradores
export function lerColaboradores(buffer) {
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true })

  if (!wb.Sheets['ciclo_colaborador']) {
    throw new Error('Aba "ciclo_colaborador" não encontrada na planilha.')
  }

  const ler = (aba) =>
    wb.Sheets[aba] ? XLSX.utils.sheet_to_json(wb.Sheets[aba], { defval: null }) : []

  // data de início de cada ciclo, para saber qual é o mais recente
  const inicioDoCiclo = {}
  for (const c of ler('ciclo')) inicioDoCiclo[String(c.id)] = dataISO(c.data_inicio)

  // fica só a linha do ciclo mais recente de cada colaborador
  const maisRecente = {}
  for (const l of ler('ciclo_colaborador')) {
    const id = String(l.id_colaborador)
    const inicio = inicioDoCiclo[String(l.id_ciclo)] ?? ''
    if (!maisRecente[id] || inicio > maisRecente[id].inicio) {
      maisRecente[id] = { inicio, linha: l }
    }
  }

  return Object.entries(maisRecente)
    .map(([id, { linha: l }]) => ({
      id,
      nome: texto(l.colaborador_nome),
      email: texto(l.colaborador_email),
      matricula: texto(l.colaborador_matricula),
      ativo: texto(l.colaborador_status_atual) === 'A',
      dataAdmissao: dataISO(l.colaborador_data_admissao),
      unidade: texto(l.unidade_nome),
      area: texto(l.area_nome),
      cargo: texto(l.cargo_nome),
      nivel: texto(l.nivel_nome),
      lider: texto(l.nome_lider_atual),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome))
}