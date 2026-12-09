import { useEffect } from 'react'
import { Lock, LockOpen, X, ArrowDown, CircleDashed, Hourglass, CircleCheck, Star } from 'lucide-react'
import { iconos } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import IconoApp from './IconoApp'
import { textoTiempo } from '../utils/fechas'
import { abrirAppNativa, esAppNativa } from '../utils/nativo'

const t = textosNino.bloqueo
const iconosEstado = { pendiente: CircleDashed, revision: Hourglass, aprobada: CircleCheck }

// alVerPremios: si viene, cuando se acaba el tiempo aparece el botón para ganar más con estrellas
export default function PantallaBloqueo({ app, requeridas, libre, motivo = null, restantes = null, alCerrar, alVerPremios }) {
  const sinTiempo = motivo === 'tiempo'
  const despierta = libre && !sinTiempo
  const nativa = esAppNativa()
  const abrir = () => {
    alCerrar()
    if (nativa) abrirAppNativa(app.paquete).catch(() => {})
  }
  const hora = new Date().toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  return (
    <div className="bloqueo" role="dialog" aria-modal="true" aria-label={t.etiqueta(app.nombre)}>
      <button className="boton-icono bloqueo__cerrar" onClick={alCerrar} aria-label={t.cerrar}>
        <X size={22} />
      </button>

      <div className="bloqueo__contenido">
        <p className="bloqueo__hora">{hora}</p>

        <div className={'bloqueo__candado' + (despierta ? ' bloqueo__candado--libre' : '')}>
          <IconoApp app={app} size={46} strokeWidth={1.7} />
          <span className="bloqueo__sello">{despierta ? <LockOpen size={20} /> : <Lock size={20} />}</span>
        </div>

        <h2>{sinTiempo ? t.tituloSinTiempo : despierta ? t.tituloDespierta(app.nombre) : t.tituloDormida(app.nombre)}</h2>
        <p className="bloqueo__texto">
          {sinTiempo ? t.textoSinTiempo
            : !despierta ? t.textoRetos
            : restantes === null ? t.textoLibre
            : t.textoConTiempo(textoTiempo(restantes))}
        </p>

        {!libre && (
          <ul className="bloqueo__lista">
            {requeridas.map((r) => {
              const IconoReto = iconos[r.icono]
              const IconoEstado = iconosEstado[r.estado]
              return (
                <li key={r.id} className={`bloqueo__item bloqueo__item--${r.estado}`}>
                  <IconoReto size={24} />
                  <div>
                    <strong>{r.nombre}</strong>
                    <small>{t.pistas[r.estado]}</small>
                  </div>
                  <IconoEstado size={22} />
                </li>
              )
            })}
          </ul>
        )}

        <div className="bloqueo__acciones">
          {sinTiempo ? (
            alVerPremios && (
              <button className="boton boton--claro" onClick={alVerPremios}>
                <Star size={20} /> {t.ganarTiempo}
              </button>
            )
          ) : despierta ? (
            <button className="boton boton--claro" onClick={abrir}>{t.abrir(app.nombre)}</button>
          ) : (
            <button className="boton boton--claro" onClick={alCerrar}>
              {t.verRetos} <ArrowDown size={20} />
            </button>
          )}
          <button className="boton boton--vidrio" onClick={alCerrar}>{t.cerrar}</button>
        </div>

        {despierta && !nativa && <p className="bloqueo__nota">{t.demo(app.nombre)}</p>}
      </div>
    </div>
  )
}