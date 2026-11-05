import { createContext, useContext, useEffect, useState } from 'react'
import { lerColaboradores } from '../utils/lerColaboradores'
import arquivoUrl from '../../dados/avd.xlsx?url'

const ColaboradoresContext = createContext()

export function ColaboradoresProvider({ children }) {
  const [colaboradores, setColaboradores] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let cancelado = false

    fetch(arquivoUrl).then((r) => {
        if (!r.ok) throw new Error('Não foi possível carregar a planilha.')
        return r.arrayBuffer()
      })
      .then((buffer) => {
        if (!cancelado) setColaboradores(lerColaboradores(buffer))
      })
      .catch((e) => {
        if (!cancelado) setErro(e.message)
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => { cancelado = true }
  }, [])

  return (
    <ColaboradoresContext.Provider value={{ colaboradores, carregando, erro }}>
      {children}
    </ColaboradoresContext.Provider>
  )
}

export const useColaboradores = () => useContext(ColaboradoresContext)