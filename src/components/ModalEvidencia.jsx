import { useEffect, useRef, useState } from 'react'
import {
  X, Info, ShieldCheck, Send, RotateCcw, Upload, CameraOff,
} from 'lucide-react'
import { useAster } from '../context/AsterContext'
import { api } from '../api'
import { bloques, iconos, etiquetasNino } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import { sinRevision, necesitaAyuda } from '../utils/ia'
import { fotoDeVideo, fotoDeArchivo } from '../utils/foto'
import FotoEvidencia from './FotoEvidencia'
import PasosAyuda from './PasosAyuda'

const t = textosNino.evidencia

export default function ModalEvidencia({ actividad: actividadActual, alCerrar, pasosPrevios = [] }) {
  // Copia fija de la actividad: la lista se vuelve a crear con cada cambio del servidor
  // y no queremos repetir la revisión por eso
  const [actividad] = useState(actividadActual)
  const { enviarEvidencia } = useAster()
  const [paso, setPaso] = useState('camara') // camara | revisando | resultado
  const [camara, setCamara] = useState('iniciando') // iniciando | lista | sin-camara
  const [foto, setFoto] = useState(null)
  const [ia, setIA] = useState(null)
  const [pasosAnteriores, setPasosAnteriores] = useState(pasosPrevios) // para recordarlos al tomar otra foto
  const video = useRef(null)
  const archivo = useRef(null)

  const Icono = iconos[actividad.icono]
  const etiqueta = ia && etiquetasNino[ia.estatus]
  const motivo = ia && t.motivo(ia)

  // Encender la cámara mientras se está en el paso de foto
  useEffect(() => {
    if (paso !== 'camara') return
    let flujo = null
    let cancelado = false
    if (!navigator.mediaDevices?.getUserMedia) {
      Promise.resolve().then(() => !cancelado && setCamara('sin-camara'))
      return () => { cancelado = true }
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((f) => {
        if (cancelado) return f.getTracks().forEach((t) => t.stop())
        flujo = f
        if (video.current) video.current.srcObject = f
        setCamara('lista')
      })
      .catch(() => !cancelado && setCamara('sin-camara'))
    return () => {
      cancelado = true
      flujo?.getTracks().forEach((t) => t.stop())
    }
  }, [paso])

  // Revisión de la foto: Gemini a través del servidor. Si no se puede, se usa la IA simulada
  useEffect(() => {
    if (paso !== 'revisando') return
    let cancelado = false
    const peticion = foto
      ? api.validar({ foto, nombre: actividad.nombre, evidenciaEsperada: actividad.evidenciaEsperada })
        .catch((error) => sinRevision(error.codigo ?? 'sin-servidor'))
      : new Promise((resolver) => setTimeout(() => resolver(sinRevision('sin-foto')), 800))
    peticion.then((resultado) => {
      if (cancelado) return
      setIA(resultado)
      setPaso('resultado')
    })
    return () => { cancelado = true }
  }, [paso, foto, actividad])

  // Esc para cerrar
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  // Con cámara en vivo se toma la foto aquí; si no (por ejemplo en el teléfono sin HTTPS)
  // se abre la cámara del teléfono o el selector de archivos
  const tomarFoto = () => {
    if (camara === 'lista' && video.current?.videoWidth) {
      setFoto(fotoDeVideo(video.current))
      setPaso('revisando')
    } else {
      archivo.current?.click()
    }
  }

  const alElegirArchivo = async (e) => {
    const elegido = e.target.files?.[0]
    if (!elegido) return
    setFoto(await fotoDeArchivo(elegido))
    setPaso('revisando')
  }

  const repetir = () => {
    if (necesitaAyuda(ia) && ia.pasos?.length) setPasosAnteriores(ia.pasos)
    setFoto(null)
    setIA(null)
    setCamara('iniciando')
    setPaso('camara')
  }

  const enviar = () => {
    enviarEvidencia(actividad.id, actividad.fecha, { ia, foto })
    alCerrar()
  }

  return (
    <div
      className="cortina"
      onClick={(e) => e.target === e.currentTarget && alCerrar()}
      role="dialog"
      aria-modal="true"
      aria-label={t.etiqueta(actividad.nombre)}
    >
      <div className="modal" style={{ '--color': bloques[actividad.bloque].color }}>
        <header className="modal__cabecera">
          <div className="actividad__icono"><Icono size={28} /></div>
          <h2>{actividad.nombre}</h2>
          <button className="boton-icono" onClick={alCerrar} aria-label={t.cerrar}>
            <X size={22} />
          </button>
        </header>

        {paso === 'camara' && (
          <>
            <div className="visor">
              <video ref={video} autoPlay playsInline muted className={camara === 'lista' ? '' : 'oculto'} />
              {camara === 'iniciando' && <p className="visor__aviso">{t.abriendoCamara}</p>}
              {camara === 'sin-camara' && (
                <p className="visor__aviso">
                  <CameraOff size={40} strokeWidth={1.5} />
                  {t.sinCamara}
                </p>
              )}
            </div>
            <div className="pista">
              <Info size={20} />
              <span><strong>{t.muestra}</strong> {actividad.evidenciaEsperada}</span>
            </div>
            <PasosAyuda pasos={pasosAnteriores} titulo={t.recuerda} compacto />
            <div className="camara__controles">
              <button className="boton-icono boton-icono--grande" onClick={() => archivo.current?.click()} aria-label={t.subirFoto}>
                <Upload size={24} />
              </button>
              <button className="obturador" onClick={tomarFoto} aria-label={t.tomarFoto} />
              <span className="boton-icono--grande" aria-hidden="true" />
            </div>
            <input ref={archivo} type="file" accept="image/*" capture="environment" hidden onChange={alElegirArchivo} />
          </>
        )}

        {paso === 'revisando' && (
          <div className="revisando">
            <div className="giro" />
            <h3>{t.revisando}</h3>
          </div>
        )}

        {paso === 'resultado' && ia && (
          <>
            <FotoEvidencia foto={foto} className="foto--modal" />
            <div className="resultado">
              <span className={`ia-etiqueta ia--${ia.estatus}`}>
                <etiqueta.Icono size={20} />
                {etiqueta.texto}
              </span>
              {motivo && <p className="motivo">{motivo}</p>}
              {necesitaAyuda(ia) && <PasosAyuda pasos={ia.pasos} alTerminar={repetir} />}
              <p className="nota">
                <ShieldCheck size={18} />
                <span>{t.mamaPapa}</span>
              </p>
            </div>
            <div className="acciones">
              <button className="boton boton--fantasma" onClick={repetir} aria-label={t.otraVez}>
                <RotateCcw size={20} /> <span className="solo-texto">{t.otraVez}</span>
              </button>
              <button className="boton" onClick={enviar} aria-label={t.enviar}>
                <Send size={20} /> <span className="solo-texto">{t.enviar}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}