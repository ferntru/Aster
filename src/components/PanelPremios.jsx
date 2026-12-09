import { useEffect, useState } from 'react'
import { X, Trophy, Star, Flame, Clock, Medal, CircleCheck, CircleX } from 'lucide-react'
import { useAster } from '../context/AsterContext'
import { bloques } from '../data/catalogo'
import { textosNino } from '../data/textosNino.js'
import { hoyISO, textoTiempo } from '../utils/fechas'
import { METAS_RACHA } from '../utils/recompensas'
import IconoApp from './IconoApp'
import Insignia from './Insignia'
import '../premios.css'

const t = textosNino.premios

// "Mis premios": estrellas, racha, tiempo extra e insignias.
// El canje lo valida el servidor; aquí solo se explica por qué un botón no se puede usar.
export default function PanelPremios({ alCerrar }) {
  const { estrellas, racha, insignias, recompensas, minutosExtraHoy, progresoApps, canjear } = useAster()
  const [mensaje, setMensaje] = useState(null) // { ok, texto }
  const [ocupada, setOcupada] = useState(null) // paquete de la app que se está canjeando

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  const apps = progresoApps(hoyISO())
  const quedaHoy = Math.max(0, recompensas.topeMinutos - minutosExtraHoy)
  const metaRacha = METAS_RACHA.find((m) => m > racha.actual)

  // Por qué no se puede canjear en esa app (null = sí se puede)
  const razon = (p) => {
    if (!p.libre) return t.tiempo.razones.retos
    if (p.restantes === null) return t.tiempo.razones.sinLimite
    if (estrellas < recompensas.estrellas) return t.tiempo.razones.faltan(recompensas.estrellas - estrellas)
    if (recompensas.minutos > quedaHoy) return t.tiempo.razones.tope
    return null
  }

  const canjearEn = async (p) => {
    setOcupada(p.paquete)
    setMensaje(null)
    try {
      await canjear(p.paquete)
      setMensaje({ ok: true, texto: t.tiempo.listo(recompensas.minutos, p.app.nombre) })
    } catch (error) {
      setMensaje({ ok: false, texto: t.tiempo.errores[error.codigo] ?? t.tiempo.error })
    } finally {
      setOcupada(null)
    }
  }

  return (
    <div className="cortina" onClick={(e) => e.target === e.currentTarget && alCerrar()} role="dialog" aria-modal="true" aria-label={t.titulo}>
      <div className="modal modal--premios">
        <header className="modal__cabecera">
          <div className="actividad__icono"><Trophy size={28} /></div>
          <h2>{t.titulo}</h2>
          <button className="boton-icono" onClick={alCerrar} aria-label={t.cerrar}><X size={22} /></button>
        </header>

        <p className="premios-saldo"><Star size={30} /> {t.estrellas.tienes(estrellas)}</p>

        {/* ---------- Racha ---------- */}
        <section className="premios-seccion" aria-labelledby="premios-racha">
          <h3 id="premios-racha"><Flame size={22} /> {t.racha.titulo}</h3>
          <p className="premios-dato">{t.racha.dias(racha.actual)}</p>
          {metaRacha && (
            <>
              <span className="avance"><span className="avance__valor" style={{ width: `${(racha.actual / metaRacha) * 100}%` }} /></span>
              <small className="premios-meta">{t.racha.meta(racha.actual, metaRacha)}</small>
            </>
          )}
          <p className="premios-ayuda">{t.racha.mejor(racha.mejor)}. {t.racha.descanso}</p>
        </section>

        {/* ---------- Tiempo extra ---------- */}
        <section className="premios-seccion" aria-labelledby="premios-tiempo">
          <h3 id="premios-tiempo"><Clock size={22} /> {t.tiempo.titulo}</h3>
          {!recompensas.activa ? (
            <p className="premios-ayuda">{t.tiempo.apagado}</p>
          ) : (
            <>
              <p className="premios-dato">{t.tiempo.precio(recompensas.estrellas, recompensas.minutos)}</p>
              <p className="premios-ayuda">{t.tiempo.quedaHoy(quedaHoy)}</p>
              <ul className="tiempo-lista">
                {apps.map((p) => {
                  const motivo = razon(p)
                  return (
                    <li key={p.app.id} className="tiempo-fila">
                      <span className="app-icono"><IconoApp app={p.app} size={p.app.imagen ? 34 : 22} /></span>
                      <span className="tiempo-fila__texto">
                        <strong>{p.app.nombre}</strong>
                        <small>
                          {motivo ?? (p.restantes === 0 ? t.tiempo.sinTiempo : t.tiempo.quedan(textoTiempo(p.restantes)))}
                        </small>
                      </span>
                      <button className="boton boton--chico" disabled={motivo !== null || ocupada !== null}
                        onClick={() => canjearEn(p)} aria-label={`${p.app.nombre}: ${t.tiempo.boton(recompensas.minutos)}`}>
                        <Clock size={18} /> {t.tiempo.boton(recompensas.minutos)}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {mensaje && (
                <p className={'premios-mensaje ' + (mensaje.ok ? 'premios-mensaje--ok' : 'premios-mensaje--error')} role="status">
                  {mensaje.ok ? <CircleCheck size={20} /> : <CircleX size={20} />} {mensaje.texto}
                </p>
              )}
            </>
          )}
        </section>

        {/* ---------- Insignias ---------- */}
        <section className="premios-seccion" aria-labelledby="premios-insignias">
          <h3 id="premios-insignias"><Medal size={22} /> {t.insignias.titulo}</h3>
          <p className="premios-ayuda">{t.insignias.categorias}</p>
          <ul className="categorias">
            {Object.entries(bloques).map(([clave, b]) => {
              const niveles = insignias.filter((i) => i.tipo === 'bloque' && i.bloque === clave)
              const siguiente = niveles.find((i) => !i.ganada)
              return (
                <li key={clave} className="categoria" style={{ '--color': b.color }}>
                  <span className="categoria__nombre">
                    <strong><span className="punto" /> {b.nombre}</strong>
                    <small>{siguiente ? t.insignias.progreso(siguiente.progreso, siguiente.meta) : t.insignias.completa}</small>
                  </span>
                  <span className="categoria__medallas">
                    {niveles.map((i) => (
                      <span key={i.id} className={'medalla-mini' + (i.ganada ? ' medalla-mini--ganada' : '')} style={{ '--nivel': `var(--${i.nivel})` }}
                        aria-label={`${b.nombre}, ${t.insignias.niveles[i.nivel]}: ${i.ganada ? t.insignias.ganada : t.insignias.progreso(i.progreso, i.meta)}`}>
                        {i.ganada ? <Medal size={20} aria-hidden="true" /> : i.meta}
                      </span>
                    ))}
                  </span>
                </li>
              )
            })}
          </ul>

          <p className="premios-ayuda">{t.insignias.especiales}</p>
          <div className="insignias-rejilla">
            {insignias.filter((i) => i.tipo !== 'bloque').map((i) => <Insignia key={i.id} insignia={i} />)}
          </div>
        </section>
      </div>
    </div>
  )
}