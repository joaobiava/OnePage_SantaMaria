import { Routes, Route} from 'react-router-dom'
import Colaboradores from './pages/Colaboradores/Colaboradores'
import Colaborador from './pages/Colaborador/Colaborador' 

export default function App(){
  return(
    <Routes>
      <Route path='/' element={<Colaboradores />} />
      <Route path='/colaborador/:id' element={<Colaborador />} />
    </Routes>
  )
}