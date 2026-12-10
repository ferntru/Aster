import { useEffect, useRef } from 'react'
import { Sparkle, Star, ThumbsUp } from 'lucide-react'
import Mascota from './Mascota'
import Insignia from './Insignia'
import { bloques, iconos } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import '../premios.css'

const t = textosNino.celebracion

// Pantalla corta con Astri que celebra.
// celebracion = { tipo: 'reto', actividad } | { tipo: 'insignia', insignia }
export default function Celebracion({ celebracion, alCerrar }) {
  const boton = useRef(null)
  const esReto = celebracion.tipo === 'reto'
  const actividad = celebracion.actividad
  const Icono = esReto ? iconos[actividad.icono] : null
  const estrellas = esReto ? actividad.estrellasGanadas : 0
  const titulo = esReto ? t.reto.titulo(estrellas) : t.insignia.titulo

  useEffect(() => {
    boton.current?.focus()
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  return (
    <div className="cortina cortina--centro" onClick={(e) => e.target === e.currentTarget && alCerrar()}
      role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="modal modal--celebracion" style={esReto ? { '--color': bloques[actividad.bloque].color } : undefined}>
        <Sparkle className="chispa chispa--1" size={22} aria-hidden="true" />
        <Sparkle className="chispa chispa--2" size={16} aria-hidden="true" />
        <Sparkle className="chispa chispa--3" size={18} aria-hidden="true" />

        <div className="celebracion">
          <Mascota />
          <h2>{titulo}</h2>

          {esReto ? (
            <>
              {estrellas > 0 && (
                <div className="celebracion__estrellas" aria-hidden="true">
                  {Array.from({ length: Math.min(estrellas, 5) }, (_, i) => <Star key={i} size={34} />)}
                </div>
              )}
              <p className="celebracion__reto">
                <span className="actividad__icono"><Icono size={24} /></span>
                {actividad.nombre}
              </p>
              <p className="celebracion__frase">{t.reto.frases[actividad.id % t.reto.frases.length]}</p>
            </>
          ) : (
            <Insignia insignia={celebracion.insignia} grande />
          )}

          <button ref={boton} className="boton" onClick={alCerrar} aria-label={t.boton}>
            <ThumbsUp size={22} className="solo-imagen" /> <span className="solo-texto">{t.boton}</span>
          </button>
        </div>
      </div>
    </div>
  )
}