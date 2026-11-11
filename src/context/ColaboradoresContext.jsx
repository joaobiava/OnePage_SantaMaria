import { createContext, useContext, useEffect, useState } from 'react'
import { carregarColaboradores } from '../services/colaboradoresService'

const ColaboradoresContext = createContext()

export function ColaboradoresProvider({ children }) {
  const [colaboradores, setColaboradores] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let cancelado = false

    async function carregar() {
      try {
        setCarregando(true)
        setErro('')

        const dados = await carregarColaboradores()

        if (!cancelado) {
          setColaboradores(dados)
        }
      } catch (e) {
        if (!cancelado) {
          setErro(e.message)
        }
      } finally {
        if (!cancelado) {
          setCarregando(false)
        }
      }
    }

    carregar()

    return () => {
      cancelado = true
    }
  }, [])

  return (
    <ColaboradoresContext.Provider
      value={{
        colaboradores,
        carregando,
        erro,
      }}
    >
      {children}
    </ColaboradoresContext.Provider>
  )
}

export const useColaboradores = () =>
  useContext(ColaboradoresContext)