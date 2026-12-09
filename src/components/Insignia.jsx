import { Medal, Flame, Sparkles } from 'lucide-react'
import { bloques } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import '../premios.css'

const t = textosNino.premios.insignias

// Una insignia (de categoría, de racha o de día perfecto). Si todavía no se gana se ve apagada
// con su avance ("2 de 5"). Los colores de bronce, plata y oro viven en premios.css.
export default function Insignia({ insignia, grande = false }) {
  const { tipo, nivel, bloque, meta, progreso, ganada } = insignia
  const Icono = tipo === 'racha' ? Flame : tipo === 'perfecto' ? Sparkles : Medal
  const color = tipo === 'bloque' ? `var(--${nivel})` : tipo === 'racha' ? 'var(--coral)' : 'var(--lavanda)'
  const nombre = t.nombre(insignia, bloque ? bloques[bloque]?.nombre : null)
  const detalle = ganada ? (tipo === 'bloque' ? t.niveles[nivel] : t.ganada) : t.progreso(progreso, meta)

  return (
    <div className={'insignia' + (ganada ? ' insignia--ganada' : '') + (grande ? ' insignia--grande' : '')} style={{ '--color': color }}>
      <span className="insignia__medalla"><Icono size={grande ? 52 : 28} strokeWidth={1.9} aria-hidden="true" /></span>
      <strong>{nombre}</strong>
      <small>{detalle}</small>
    </div>
  )
}