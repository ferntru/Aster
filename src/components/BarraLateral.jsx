import { NavLink } from 'react-router-dom'

const enlaces = [
  { ruta: '/', icono: '📅', texto: 'Hoy' },
  { ruta: '/bloqueo', icono: '🔒', texto: 'Bloqueo' },
  { ruta: '/evidencia', icono: '📸', texto: 'Foto' },
  { ruta: '/tutor', icono: '👨‍👩‍👦', texto: 'Tutor' },
  { ruta: '/historial', icono: '⭐', texto: 'Estrellas' },
]

export default function BarraLateral() {
  return (
    <nav className="barra">
      <div className="barra__logo">AS<span>★</span>ER</div>
      {enlaces.map((e) => (
        <NavLink
          key={e.ruta}
          to={e.ruta}
          end={e.ruta === '/'}
          className={({ isActive }) => 'barra__enlace' + (isActive ? ' activo' : '')}
        >
          <span className="icono">{e.icono}</span>
          {e.texto}
        </NavLink>
      ))}
    </nav>
  )
}