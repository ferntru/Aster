import { useEffect, useState } from 'react'
import {
  Camera, X, Info, ShieldCheck, Send, RotateCcw, ImageIcon,
  CircleCheck, CircleHelp, CircleX,
} from 'lucide-react'
import { useActividades } from '../context/ActividadesContext'
import { bloques } from '../data/actividades'

const etiquetasIA = {
  probable:    { texto: 'Probable cumplida', Icono: CircleCheck },
  dudosa:      { texto: 'Dudosa',            Icono: CircleHelp },
  no_cumplida: { texto: 'No cumplida',       Icono: CircleX },
}

export default function ModalEvidencia({ actividad, alCerrar }) {
  const { enviarEvidencia } = useActividades()
  const [paso, setPaso] = useState('camara') // camara | revisando | resultado
  const Icono = actividad.icono
  const ia = actividad.iaSimulada
  const etiqueta = etiquetasIA[ia.estatus]

  // La "IA" tarda un momento en responder (simulado)
  useEffect(() => {
    if (paso !== 'revisando') return
    const temporizador = setTimeout(() => setPaso('resultado'), 1800)
    return () => clearTimeout(temporizador)
  }, [paso])

  // Esc para cerrar
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  const enviar = () => {
    enviarEvidencia(actividad.id, ia)
    alCerrar()
  }

  return (
    <div
      className="cortina"
      onClick={(e) => e.target === e.currentTarget && alCerrar()}
      role="dialog"
      aria-modal="true"
      aria-label={`Evidencia: ${actividad.nombre}`}
    >
      <div className="modal" style={{ '--color': bloques[actividad.bloque].color }}>
        <header className="modal__cabecera">
          <div className="actividad__icono"><Icono size={28} /></div>
          <h2>{actividad.nombre}</h2>
          <button className="boton-icono" onClick={alCerrar} aria-label="Cerrar">
            <X size={22} />
          </button>
        </header>

        {paso === 'camara' && (
          <>
            <div className="visor"><Camera size={64} strokeWidth={1.4} /></div>
            <div className="pista">
              <Info size={20} />
              <span>En la foto debe verse: {actividad.evidenciaEsperada}</span>
            </div>
            <button className="obturador" onClick={() => setPaso('revisando')} aria-label="Tomar foto" />
          </>
        )}

        {paso === 'revisando' && (
          <div className="revisando">
            <div className="giro" />
            <h3>Revisando tu foto…</h3>
            <p>Un momento, ya casi.</p>
          </div>
        )}

        {paso === 'resultado' && (
          <>
            <div className="visor visor--foto"><ImageIcon size={64} strokeWidth={1.4} /></div>
            <div className="resultado">
              <span className={`ia-etiqueta ia--${ia.estatus}`}>
                <etiqueta.Icono size={20} />
                {etiqueta.texto}
              </span>
              <div className="confianza">
                <span>Confianza de la IA</span>
                <span>{ia.confianza}%</span>
              </div>
              <div className="barra"><div className="barra__valor" style={{ width: `${ia.confianza}%` }} /></div>
              <p className="motivo">{ia.motivo}</p>
              <p className="nota">
                <ShieldCheck size={18} />
                <span>La decisión final es de mamá o papá. La IA solo da una primera opinión.</span>
              </p>
            </div>
            <div className="acciones">
              <button className="boton boton--fantasma" onClick={() => setPaso('camara')}>
                <RotateCcw size={20} /> Repetir foto
              </button>
              <button className="boton" onClick={enviar}>
                <Send size={20} /> Enviar a mamá y papá
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}