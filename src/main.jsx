import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import { ColaboradoresProvider } from './context/ColaboradoresContext.jsx'
import Header from '../src/components/Header/Header.jsx' 
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <Header/>
      <ColaboradoresProvider>
        <App />
      </ColaboradoresProvider>
    </BrowserRouter>
  </StrictMode>,
)
