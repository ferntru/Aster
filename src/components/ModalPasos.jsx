import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../api'
import { bloques, iconos } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import Mascota from './Mascota'
import PasosAyuda from './PasosAyuda'

const t = textosNino.pasosReto

// Cómo hacer un reto, un paso a la vez (se abre al tocar un reto en la pantalla de app dormida).
// Los pasos los escribe Gemini con pictogramas; sin IA se usan unos pasos sencillos para cualquier reto.
// En el último paso, si el reto falta, el botón lleva a tomar la foto.
export default function ModalPasos({ actividad: actividadActual, alCerrar, alTomarFoto }) {
  const [actividad] = useState(actividadActual) // copia fija: la lista cambia con cada aviso del servidor
  const [pasos, setPasos] = useState(null)
  const Icono = iconos[actividad.icono]

  useEffect(() => {
    let vigente = true
    api.pasos({ nombre: actividad.nombre, evidenciaEsperada: actividad.evidenciaEsperada })
      .then((r) => vigente && setPasos(r.pasos?.length ? r.pasos : t.genericos))
      .catch(() => vigente && setPasos(t.genericos))
    return () => { vigente = false }
  }, [actividad])

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  const falta = actividad.estado === 'pendiente'

  return (
    <div className="cortina" onClick={(e) => e.target === e.currentTarget && alCerrar()}
      role="dialog" aria-modal="true" aria-label={actividad.nombre}>
      <div className="modal" style={{ '--color': bloques[actividad.bloque].color }}>
        <header className="modal__cabecera">
          <div className="actividad__icono"><Icono size={28} /></div>
          <h2>{actividad.nombre}</h2>
          <button className="boton-icono" onClick={alCerrar} aria-label={t.cerrar}><X size={22} /></button>
        </header>

        {!pasos ? (
          <div className="pasos-cargando" role="status">
            <Mascota />
            <p>{t.cargando}</p>
          </div>
        ) : (
          <PasosAyuda pasos={pasos} alTerminar={falta ? () => alTomarFoto(pasos) : undefined} textoTerminar={t.tomarFoto} />
        )}
      </div>
    </div>
  )
}
