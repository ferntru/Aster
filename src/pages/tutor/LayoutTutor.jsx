import { NavLink, Link, Outlet } from 'react-router-dom'
import { CalendarDays, ListPlus, Smartphone, Trophy, ArrowLeftRight } from 'lucide-react'

// Vista del tutor: sin Astri, más sobria y con navegación por pestañas
export default function LayoutTutor() {
  const clase = ({ isActive }) => 'tutor-nav__item' + (isActive ? ' activo' : '')

  return (
    <div className="tutor">
      <header className="tutor-barra">
        <div className="tutor-barra__marca">
          <strong>Aster</strong>
          <span>Tutor</span>
        </div>
        <nav className="tutor-nav" aria-label="Secciones del tutor">
          <NavLink to="/tutor" end className={clase}>
            <CalendarDays size={20} /> Calendario
          </NavLink>
          <NavLink to="/tutor/actividades" className={clase}>
            <ListPlus size={20} /> Actividades
          </NavLink>
          <NavLink to="/tutor/apps" className={clase}>
            <Smartphone size={20} /> Apps
          </NavLink>
          <NavLink to="/tutor/premios" className={clase}>
            <Trophy size={20} /> Premios
          </NavLink>
        </nav>
        <Link to="/" className="cambiar-rol cambiar-rol--barra" title="Pantalla temporal de la demo">
          <ArrowLeftRight size={16} /> Cambiar de rol
        </Link>
      </header>
      <main className="tutor__contenido">
        <Outlet />
      </main>
    </div>
  )
}