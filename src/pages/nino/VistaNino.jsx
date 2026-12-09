import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Star, Sparkle, Clock, Camera, Lock, LockOpen, ChevronLeft, ChevronRight,
  Hourglass, CircleCheck, ArrowLeftRight, MessageCircle, RotateCcw, Flame, Trophy, Images, Volume2,
} from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { bloques, iconos } from '../../data/catalogo'
import { textosNino } from '../../data/textosNino.js'
import { hoyISO, formatoHora, textoTiempo } from '../../utils/fechas'
import Mascota from '../../components/Mascota'
import ModalEvidencia from '../../components/ModalEvidencia'
import PantallaBloqueo from '../../components/PantallaBloqueo'
import PanelPremios from '../../components/PanelPremios'
import Celebracion from '../../components/Celebracion'
import IconoApp from '../../components/IconoApp'
import { api } from '../../api'
import { esAppNativa, leerAppsInstaladas } from '../../utils/nativo'
import PermisosBloqueo from '../../components/PermisosBloqueo'
import { useLecturaPorPresion } from '../../hooks/useLecturaPorPresion'
import { hayVoz } from '../../utils/voz'
import '../../lector.css'

// Los textos del niño viven en src/data/textosNino.js (frases cortas, palabras sencillas)
const t = textosNino
const iconosEstadoNino = { revision: Hourglass, aprobada: CircleCheck }

// Celebraciones ya mostradas en este teléfono: retos ("r:id|fecha") e insignias ("i:id")
const CLAVE_VISTAS = 'aster-celebraciones'
function leerVistas() {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE_VISTAS))
    return Array.isArray(lista) ? lista : null
  } catch {
    return null
  }
}
function guardarVistas(lista) {
  try {
    localStorage.setItem(CLAVE_VISTAS, JSON.stringify(lista.slice(-300)))
  } catch {
    // sin almacenamiento: la celebración puede repetirse, no pasa nada grave
  }
}

// Modo con más imágenes: se guarda en este teléfono
const CLAVE_IMAGENES = 'aster-modo-imagenes'
const leerModoImagenes = () => {
  try { return localStorage.getItem(CLAVE_IMAGENES) === '1' } catch { return false }
}

export default function VistaNino() {
  const { appsEn, actividadesDelDia, progresoApps, estrellas, racha, insignias, recompensas } = useAster()
  const [conFoto, setConFoto] = useState(null) // id de la actividad con el modal de foto abierto
  const [appAbierta, setAppAbierta] = useState(null)
  const [premiosAbierto, setPremiosAbierto] = useState(false)
  // La primera vez, las insignias que ya estaban ganadas no se celebran (solo las nuevas)
  const [vistas, setVistas] = useState(() => {
    const guardadas = leerVistas()
    if (guardadas) return guardadas
    const iniciales = insignias.filter((i) => i.ganada).map((i) => `i:${i.id}`)
    guardarVistas(iniciales)
    return iniciales
  })
  // En Android, la pantalla de bloqueo del teléfono abre Aster con ?bloqueo=paquete
  const [parametros, setParametros] = useSearchParams()
  const paqueteBloqueo = parametros.get('bloqueo')
  const nativa = esAppNativa()
  const carrusel = useRef(null)
  const raiz = useRef(null)
  const [modoImagenes, setModoImagenes] = useState(leerModoImagenes)
  // Mantener presionado 3 segundos lee en voz alta lo que se tocó (en todo el contenido, modales incluidos)
  useLecturaPorPresion(raiz)
  const cambiarModoImagenes = () => {
    const nuevo = !modoImagenes
    setModoImagenes(nuevo)
    try { localStorage.setItem(CLAVE_IMAGENES, nuevo ? '1' : '0') } catch { /* sin almacenamiento */ }
  }

  // En la app de Android: mandar al servidor las apps instaladas, para que el tutor elija de ahí
  useEffect(() => {
    if (!esAppNativa()) return
    leerAppsInstaladas()
      .then(api.reportarApps)
      .catch((error) => console.warn('No se pudieron leer las apps del teléfono', error))
  }, [])

  const hoy = hoyISO()
  const retos = actividadesDelDia(hoy)
  const progreso = progresoApps(hoy)
  const apps = appsEn(hoy)
  const aprobadas = retos.filter((a) => a.estado === 'aprobada').length
  const pendientes = retos.filter((a) => a.estado === 'pendiente').length
  const otraFoto = retos.filter((a) => a.estado === 'pendiente' && a.mensaje).length

  const retoConFoto = retos.find((a) => a.id === conFoto)
  const appSeleccionada = progreso.find((p) => p.app.id === appAbierta)
    ?? (paqueteBloqueo ? progreso.find((p) => p.app.paquete === paqueteBloqueo) : undefined)
  const cerrarBloqueo = () => {
    setAppAbierta(null)
    if (paqueteBloqueo) setParametros({}, { replace: true })
  }

  // Siguiente celebración pendiente: primero los retos recién aprobados, luego las insignias nuevas
  const retoNuevo = retos.find((a) => a.estado === 'aprobada' && !vistas.includes(`r:${a.id}|${a.fecha}`))
  const insigniaNueva = insignias.find((i) => i.ganada && !vistas.includes(`i:${i.id}`))
  const pendiente = retoNuevo
    ? { tipo: 'reto', clave: `r:${retoNuevo.id}|${retoNuevo.fecha}`, actividad: retoNuevo }
    : insigniaNueva
      ? { tipo: 'insignia', clave: `i:${insigniaNueva.id}`, insignia: insigniaNueva }
      : null
  // No se interrumpe una foto, una pantalla de bloqueo ni el panel de premios
  const celebrando = !conFoto && !appSeleccionada && !premiosAbierto ? pendiente : null
  const terminarCelebracion = () => {
    const nuevas = [...vistas, celebrando.clave]
    setVistas(nuevas)
    guardarVistas(nuevas)
  }

  const mover = (direccion) =>
    carrusel.current?.scrollBy({ left: direccion * carrusel.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <main ref={raiz} className={'contenido contenido--nino' + (modoImagenes ? ' modo-imagenes' : '')}>
      {!nativa && (
        <Link to="/" className="cambiar-rol" title="Pantalla temporal de la demo">
          <ArrowLeftRight size={16} /> Cambiar de rol
        </Link>
      )}

      <header className="cabecera">
        <Sparkle className="destello destello--1" size={18} aria-hidden="true" />
        <Sparkle className="destello destello--2" size={14} aria-hidden="true" />
        <Mascota />
        <div className="globo">
          <small>{t.astri.titulo}</small>
          <p>{t.astri.mensaje({ total: retos.length, aprobadas, pendientes, otraFoto })}</p>
        </div>
        <div className="chip-estrellas" aria-label={t.inicio.estrellas(estrellas)}>
          <Star size={24} /> {estrellas}
        </div>
      </header>

      {nativa && <PermisosBloqueo />}

      {/* ---------- Resumen de premios ---------- */}
      <button className="premios-resumen" onClick={() => setPremiosAbierto(true)}>
        <span className="premios-resumen__item"><Flame size={22} /> {t.premios.resumen.racha(racha.actual)}</span>
        <span className="premios-resumen__item premios-resumen__item--insignias">
          <Trophy size={22} /> {t.premios.resumen.insignias(insignias.filter((i) => i.ganada).length, insignias.length)}
        </span>
        <span className="premios-resumen__ir">{t.premios.boton} <ChevronRight size={18} /></span>
      </button>

      {/* ---------- Leer en voz alta e imágenes ---------- */}
      <div className="lector-barra">
        <button className="lector-boton" aria-pressed={modoImagenes} onClick={cambiarModoImagenes}>
          <Images size={22} /> {modoImagenes ? t.lector.menosImagenes : t.lector.masImagenes}
        </button>
        {hayVoz() && <span className="lector-barra__ayuda"><Volume2 size={20} /> {t.lector.ayuda}</span>}
      </div>

      {/* ---------- Carrusel de apps ---------- */}
      <section className="seccion" aria-labelledby="titulo-apps">
        <div className="seccion__cabecera">
          <h2 id="titulo-apps">{t.inicio.misApps}</h2>
          <div className="carrusel__flechas">
            <button className="boton-icono" onClick={() => mover(-1)} aria-label={t.inicio.atras}>
              <ChevronLeft size={22} />
            </button>
            <button className="boton-icono" onClick={() => mover(1)} aria-label={t.inicio.adelante}>
              <ChevronRight size={22} />
            </button>
          </div>
        </div>

        <div className="carrusel" ref={carrusel}>
          {progreso.map(({ app, requeridas, hechas, libre, restantes, motivo }) => {
            const porcentaje = requeridas.length ? (hechas / requeridas.length) * 100 : 100
            return (
              <button
                key={app.id}
                className={'app-carrusel' + (libre && motivo !== 'tiempo' ? ' app-carrusel--libre' : '')}
                onClick={() => setAppAbierta(app.id)}
                aria-label={t.appTarjeta.etiqueta(app.nombre, libre, hechas, requeridas.length)}
              >
                <span className="app-carrusel__candado">{libre && motivo !== 'tiempo' ? <LockOpen size={18} /> : <Lock size={18} />}</span>
                <span className="app-carrusel__icono"><IconoApp app={app} size={40} strokeWidth={1.8} /></span>
                <strong>{app.nombre}</strong>
                <span className="avance"><span className="avance__valor" style={{ width: `${porcentaje}%` }} /></span>
                <small>
                  {motivo === 'tiempo' ? t.appTarjeta.sinTiempo
                    : !libre ? t.appTarjeta.avance(hechas, requeridas.length)
                    : restantes === null ? t.appTarjeta.libre
                    : t.appTarjeta.lista(textoTiempo(restantes))}
                </small>
              </button>
            )
          })}
        </div>
      </section>

      {/* ---------- Retos de hoy ---------- */}
      <section className="seccion" aria-labelledby="titulo-retos">
        <div className="seccion__cabecera">
          <h2 id="titulo-retos">{t.inicio.misRetos}</h2>
          <span className="seccion__cuenta">{t.inicio.cuenta(aprobadas, retos.length)}</span>
        </div>

        {retos.length === 0 && <p className="vacio-chico">{t.inicio.sinRetos}</p>}

        <div className="lista">
          {retos.map((a) => {
            const Icono = iconos[a.icono]
            const EstadoIcono = iconosEstadoNino[a.estado]
            const repetir = a.estado === 'pendiente' && a.mensaje
            const despierta = apps.filter((app) => a.apps.includes(app.id))
            return (
              <article key={a.id} className={`actividad actividad--${a.estado}` + (repetir ? ' actividad--repetir' : '')}
                style={{ '--color': bloques[a.bloque].color }}>
                <div className="actividad__icono"><Icono size={32} strokeWidth={1.9} /></div>
                <div className="actividad__info">
                  <h3>{a.nombre}</h3>
                  <div className="actividad__meta">
                    <span className="meta-item"><Clock size={16} /> {formatoHora(a.hora)}</span>
                    {a.estrellas > 0 && (
                      <span className="meta-item meta-item--estrellas" aria-label={t.inicio.valeEstrellas(a.estrellas)}>
                        {modoImagenes && a.estrellas <= 5
                          ? <span className="estrellas-dibujadas" aria-hidden="true">{Array.from({ length: a.estrellas }, (_, i) => <Star key={i} size={16} />)}</span>
                          : <><Star size={16} /> {a.estrellas}</>}
                      </span>
                    )}
                    {despierta.length > 0 && (
                      <span className="meta-item" title={t.inicio.appsQueAbres}>
                        <LockOpen size={16} />
                        {despierta.map((app) => <IconoApp key={app.id} app={app} size={16} />)}
                      </span>
                    )}
                  </div>
                  {repetir && (
                    <p className="mensaje-nino"><MessageCircle size={18} /> {a.mensaje}</p>
                  )}
                </div>
                {a.estado === 'pendiente' ? (
                  <button className="boton boton--chico" onClick={() => setConFoto(a.id)}>
                    {repetir
                      ? <><RotateCcw size={20} /> {t.inicio.otraFoto}</>
                      : <><Camera size={20} /> {t.inicio.tomarFoto}</>}
                  </button>
                ) : (
                  <span className={`estado estado--${a.estado}`}>
                    <EstadoIcono size={18} /> {t.inicio.estados[a.estado]}
                  </span>
                )}
              </article>
            )
          })}
        </div>
      </section>

      {retoConFoto && <ModalEvidencia actividad={retoConFoto} alCerrar={() => setConFoto(null)} />}
      {appSeleccionada && (
        <PantallaBloqueo
          app={appSeleccionada.app}
          requeridas={appSeleccionada.requeridas}
          libre={appSeleccionada.libre}
          motivo={appSeleccionada.motivo}
          restantes={appSeleccionada.restantes}
          alCerrar={cerrarBloqueo}
          alVerPremios={recompensas.activa ? () => { cerrarBloqueo(); setPremiosAbierto(true) } : undefined}
        />
      )}
      {premiosAbierto && <PanelPremios alCerrar={() => setPremiosAbierto(false)} />}
      {celebrando && <Celebracion celebracion={celebrando} alCerrar={terminarCelebracion} />}
    </main>
  )
}