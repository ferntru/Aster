import { NavLink, useLocation } from 'react-router-dom'
import { CalendarDays, Smartphone, Star, ShieldCheck } from 'lucide-react'

const enlaces = [
  { ruta: '/', Icono: CalendarDays, texto: 'Hoy' },
  { ruta: '/apps', Icono: Smartphone, texto: 'Apps' },
  { ruta: '/estrellas', Icono: Star, texto: 'Estrellas' },
  { ruta: '/tutor', Icono: ShieldCheck, texto: 'Tutor' },
]

export default function Dock() {
  const { pathname } = useLocation()
  const indice = Math.max(
    0,
    enlaces.findIndex((e) => (e.ruta === '/' ? pathname === '/' : pathname.startsWith(e.ruta))),
  )

  return (
    <nav className="dock" style={{ '--i': indice }} aria-label="Navegación principal">
      <span className="dock__indicador" />
      {enlaces.map(({ ruta, Icono, texto }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'}
          className={({ isActive }) => 'dock__item' + (isActive ? ' activo' : '')}
        >
          <Icono size={26} strokeWidth={2.2} />
          {texto}
        </NavLink>
      ))}
    </nav>
  )
}