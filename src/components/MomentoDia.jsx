import { Sunrise, Sun, Moon } from 'lucide-react'
import { textosNino } from '../data/textosNino.js'

const iconos = { manana: Sunrise, tarde: Sun, noche: Moon }

// "Mañana", "Tarde" o "Noche" con su dibujo (en lugar de una hora con am/pm)
export default function MomentoDia({ momento, size = 16, className = 'meta-item' }) {
  const Icono = iconos[momento]
  const texto = textosNino.momentos[momento]
  return (
    <span className={`${className} momento momento--${momento}`} aria-label={texto}>
      <Icono size={size} aria-hidden="true" /> <span className="solo-texto">{texto}</span>
    </span>
  )
}
