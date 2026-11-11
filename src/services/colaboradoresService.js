const BASE = import.meta.env.BASE_URL

export async function carregarColaboradores() {
  const resposta = await fetch(
    `${BASE}dados/colaboradores.json`
  )

  if (!resposta.ok) {
    throw new Error(
      'Não foi possível carregar os colaboradores.'
    )
  }

  return resposta.json()
}