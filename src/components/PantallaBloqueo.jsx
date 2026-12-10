import { useEffect, useState } from 'react'
import { hablar } from '../utils/voz'
import { Sun, X, ArrowDown, CircleDashed, Hourglass, CircleCheck, Star, Clock, Play, ChevronRight } from 'lucide-react'
import IconoSueno from './IconoSueno'
import { iconos } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import IconoApp from './IconoApp'
import { textoTiempo, momentoActual } from '../utils/fechas'
import MomentoDia from './MomentoDia'
import { abrirAppNativa, esAppNativa } from '../utils/nativo'

const t = textosNino.bloqueo
const iconosEstado = { pendiente: CircleDashed, revision: Hourglass, aprobada: CircleCheck }

// alVerPremios: si viene, cuando se acaba el tiempo aparece el botón para ganar más con estrellas
// alVerPasos(reto): al tocar un reto de la lista se abre su paso a paso
export default function PantallaBloqueo({ app, requeridas, libre, motivo = null, restantes = null, alCerrar, alVerPremios, alVerPasos }) {
  const sinTiempo = motivo === 'tiempo'
  const despierta = libre && !sinTiempo
  const nativa = esAppNativa()
  // Frase de ánimo para el primer reto que falta (una distinta cada vez que se abre)
  const [animo] = useState(() => t.animo[Math.floor(Math.random() * t.animo.length)])
  const primeroQueFalta = !libre ? requeridas.find((r) => r.estado === 'pendiente') : null
  useEffect(() => {
    if (primeroQueFalta) hablar(animo)
    // solo al abrir la pantalla
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const abrir = () => {
    alCerrar()
    if (nativa) abrirAppNativa(app.paquete).catch(() => {})
  }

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
        <MomentoDia momento={momentoActual()} size={44} className="bloqueo__hora" />

        <div className={'bloqueo__candado' + (despierta ? ' bloqueo__candado--libre' : '')}>
          <IconoApp app={app} size={46} strokeWidth={1.7} />
          <span className="bloqueo__sello">{despierta ? <Sun size={22} /> : <IconoSueno size={22} />}</span>
        </div>

        <h2>{sinTiempo ? t.tituloSinTiempo : despierta ? t.tituloDespierta(app.nombre) : t.tituloDormida(app.nombre)}</h2>
        <p className="bloqueo__texto" data-leer="">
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
              const primero = r.id === primeroQueFalta?.id
              return (
                <li key={r.id}>
                  {primero && <p className="bloqueo__animo">{animo}</p>}
                  <button type="button" className={`bloqueo__item bloqueo__item--${r.estado}` + (primero ? ' bloqueo__item--primero' : '')}
                    onClick={() => alVerPasos?.(r)}>
                    <IconoReto size={24} />
                    <div>
                      <strong>{r.nombre}</strong>
                      <small className="solo-texto">{t.pistas[r.estado]}</small>
                    </div>
                    <IconoEstado size={22} />
                    {alVerPasos && <ChevronRight size={22} className="bloqueo__ir" aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <div className="bloqueo__acciones">
          {sinTiempo ? (
            alVerPremios && (
              <button className="boton boton--claro" onClick={alVerPremios} aria-label={t.ganarTiempo}>
                <Star size={20} /> <Clock size={20} className="solo-imagen" /> <span className="solo-texto">{t.ganarTiempo}</span>
              </button>
            )
          ) : despierta ? (
            <button className="boton boton--claro" onClick={abrir} aria-label={t.abrir(app.nombre)}>
              <Play size={20} className="solo-imagen" /> <span className="solo-texto">{t.abrir(app.nombre)}</span>
            </button>
          ) : (
            <button className="boton boton--claro" onClick={alCerrar} aria-label={t.verRetos}>
              <span className="solo-texto">{t.verRetos}</span> <ArrowDown size={20} />
            </button>
          )}
          <button className="boton boton--vidrio" onClick={alCerrar} aria-label={t.cerrar}>
            <X size={20} className="solo-imagen" /> <span className="solo-texto">{t.cerrar}</span>
          </button>
        </div>

      </div>
    </div>
  )
}