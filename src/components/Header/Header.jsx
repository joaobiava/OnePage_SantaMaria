import {Bell} from 'lucide-react'
import logo from '../../assets/react.svg'
import './Header.css';

export default function Header({ nomeColaborador, cargo}){
    return(
        <header className='header'>
            <div className='header-brand'>
                <img src={logo} alt="Santa Maria" className='header-logo'/>
                <span className='header-title'>Gente & Gestão</span>
            </div>
            <button className="header-bell" aria-label='Notificações'>
                <Bell size={24} strokeWidth={1.5}/>
            </button>
        </header>
    );
}