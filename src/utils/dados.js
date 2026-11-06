import { useEffect, useState } from 'react'

const BASE = import.meta.env.BASE_URL
const cache = new Map() // cada arquivo é baixado uma única vez

function buscarJson(url) {
  if (!cache.has(url)) {
    const promessa = fetch(url)
      .then((r) => {
        // arquivo inexistente = "sem dados" (o servidor do Vite devolve o index.html em vez de 404)
        const ehJson = (r.headers.get('content-type') ?? '').includes('json')
        return r.ok && ehJson ? r.json() : null
      })
      .catch((e) => {
        cache.delete(url)
        throw e
      })
    cache.set(url, promessa)
  }
  return cache.get(url)
}

export const carregarPdi = () => buscarJson(`${BASE}dados/pdi.json`)
export const carregarClima = () => buscarJson(`${BASE}dados/clima.json`)
export const carregarFeedbacks = (idColaborador) =>
  buscarJson(`${BASE}dados/feedbacks/${idColaborador}.json`)

// Executa `carregar()` quando `chave` muda e devolve { dados, carregando, erro }
export function useDados(carregar, chave) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: '' })

  useEffect(() => {
    let cancelado = false
    setEstado({ dados: null, carregando: true, erro: '' })

    carregar()
      .then((dados) => !cancelado && setEstado({ dados, carregando: false, erro: '' }))
      .catch(() =>
        !cancelado &&
        setEstado({ dados: null, carregando: false, erro: 'Não foi possível carregar os dados.' })
      )

    return () => { cancelado = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  return estado
}