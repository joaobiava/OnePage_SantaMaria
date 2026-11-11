import { Routes, Route} from 'react-router-dom'
import Colaboradores from './pages/Colaboradores/Colaboradores'
import Colaborador from './pages/Colaborador/Colaborador' 
import ScrollToTop from './components/scrollToTop/ScrollToTop'

export default function App(){
  return(
    <>
      <ScrollToTop/>
      <Routes>
        <Route path='/' element={<Colaboradores />} />
        <Route path='/colaborador/:id' element={<Colaborador />} />
      </Routes>
    </>
  )
}