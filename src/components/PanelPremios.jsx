import { useEffect, useState } from 'react'
import { X, Trophy, Star, Flame, Clock, Medal, Sparkles, ArrowRight, CircleCheck, CircleX, Hand } from 'lucide-react'
import { useAster } from '../context/AsterContext'
import { bloques } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import { hoyISO } from '../utils/fechas'
import { METAS_RACHA } from '../utils/recompensas'
import IconoApp from './IconoApp'
import '../premios.css'
import '../juego.css'

const t = textosNino.premios

// Color e ícono de cada medalla
const iconoMedalla = (i) => (i.tipo === 'racha' ? Flame : i.tipo === 'perfecto' ? Sparkles : Medal)
const colorMedalla = (i) => (i.tipo === 'bloque' ? `var(--${i.nivel})` : i.tipo === 'racha' ? 'var(--coral)' : 'var(--lavanda)')

// "Mis premios", versión de juego: marcador grande, cambiar estrellas por tiempo con un toque
// y la colección de medallas. Pocas palabras: casi todo se entiende con dibujos.
// El canje lo valida el servidor.
export default function PanelPremios({ alCerrar }) {
  const { estrellas, racha, insignias, recompensas, minutosExtraHoy, progresoApps, canjear } = useAster()
  const [mensaje, setMensaje] = useState(null) // { ok, texto }
  const [ocupada, setOcupada] = useState(false)

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  // Apps donde se puede sumar tiempo: ya desbloqueadas y con límite de minutos
  const apps = progresoApps(hoyISO()).filter((p) => p.libre && p.restantes !== null)
  const quedaHoy = Math.max(0, recompensas.topeMinutos - minutosExtraHoy)
  const faltan = recompensas.estrellas - estrellas
  const metaRacha = METAS_RACHA.find((m) => m > racha.actual)
  const ganadas = insignias.filter((i) => i.ganada).length

  // Una sola razón, la más importante, de por qué hoy no se puede cambiar
  const razon = faltan > 0 ? t.tiempo.razones.faltan(faltan)
    : recompensas.minutos > quedaHoy ? t.tiempo.razones.tope
    : apps.length === 0 ? t.tiempo.razones.retos
    : null

  const canjearEn = async (p) => {
    setOcupada(true)
    setMensaje(null)
    try {
      await canjear(p.paquete)
      setMensaje({ ok: true, texto: t.tiempo.listo(recompensas.minutos, p.app.nombre) })
    } catch (error) {
      setMensaje({ ok: false, texto: t.tiempo.errores[error.codigo] ?? t.tiempo.error })
    } finally {
      setOcupada(false)
    }
  }

  return (
    <div className="cortina" onClick={(e) => e.target === e.currentTarget && alCerrar()} role="dialog" aria-modal="true" aria-label={t.titulo}>
      <div className="modal modal--premios panel-juego">
        <header className="modal__cabecera">
          <div className="actividad__icono"><Trophy size={28} /></div>
          <h2>{t.titulo}</h2>
          <button className="boton-icono" onClick={alCerrar} aria-label={t.cerrar}><X size={22} /></button>
        </header>

        {/* ---------- Marcador ---------- */}
        <div className="marcador">
          <div className="marcador__caja marcador__caja--estrellas" aria-label={t.estrellas.tienes(estrellas)}>
            <Star size={44} aria-hidden="true" />
            <strong>{estrellas}</strong>
            <small>{t.marcador.estrellas}</small>
          </div>
          <div className="marcador__caja marcador__caja--racha" aria-label={t.racha.dias(racha.actual)}>
            <Flame size={44} aria-hidden="true" />
            <strong>{racha.actual}</strong>
            <small>{t.marcador.racha}</small>
            {metaRacha && (
              <span className="pips pips--racha" aria-hidden="true">
                {Array.from({ length: metaRacha }, (_, i) => <span key={i} className={i < racha.actual ? 'lleno' : ''} />)}
              </span>
            )}
          </div>
        </div>

        {/* ---------- Cambiar estrellas por tiempo ---------- */}
        {recompensas.activa && (
          <section className="canje" aria-label={t.tiempo.titulo}>
            <h3>{t.tiempo.titulo}</h3>
            <p className="canje__precio" aria-label={t.tiempo.precio(recompensas.estrellas, recompensas.minutos)}>
              <span className="canje__ficha canje__ficha--estrella"><Star size={26} /> {recompensas.estrellas}</span>
              <ArrowRight size={28} aria-hidden="true" />
              <span className="canje__ficha canje__ficha--tiempo"><Clock size={26} /> {recompensas.minutos} min</span>
            </p>
            {razon ? (
              <p className="canje__razon"><Star size={20} /> {razon}</p>
            ) : (
              <>
                <p className="canje__pide"><Hand size={22} /> <span className="solo-texto">{t.tiempo.elige}</span></p>
                <div className="canje__apps">
                  {apps.map((p) => (
                    <button key={p.app.id} className="canje__app" disabled={ocupada} onClick={() => canjearEn(p)}
                      aria-label={`${p.app.nombre}: ${t.tiempo.boton(recompensas.minutos)}`}>
                      <span className="app-icono"><IconoApp app={p.app} size={p.app.imagen ? 44 : 30} /></span>
                      <strong>+{recompensas.minutos}</strong>
                    </button>
                  ))}
                </div>
              </>
            )}
            {mensaje && (
              <p className={'premios-mensaje ' + (mensaje.ok ? 'premios-mensaje--ok' : 'premios-mensaje--error')} role="status">
                {mensaje.ok ? <CircleCheck size={20} /> : <CircleX size={20} />} {mensaje.texto}
              </p>
            )}
          </section>
        )}

        {/* ---------- Colección de medallas ---------- */}
        <section className="coleccion" aria-label={t.insignias.titulo}>
          <h3>{t.insignias.titulo} <span>{ganadas}/{insignias.length}</span></h3>
          <ul className="coleccion__rejilla">
            {insignias.map((i) => {
              const Icono = iconoMedalla(i)
              const nombre = t.insignias.nombre(i, i.bloque ? bloques[i.bloque]?.nombre : null)
              const detalle = i.ganada ? (i.tipo === 'bloque' ? t.insignias.niveles[i.nivel] : t.insignias.ganada) : t.insignias.progreso(i.progreso, i.meta)
              return (
                <li key={i.id}>
                  <span className={'ficha-medalla' + (i.ganada ? ' ficha-medalla--ganada' : '')}
                    style={{ '--color': colorMedalla(i) }} aria-label={`${nombre}. ${detalle}`} data-leer="">
                    <Icono size={i.ganada ? 26 : 22} strokeWidth={2.2} />
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
