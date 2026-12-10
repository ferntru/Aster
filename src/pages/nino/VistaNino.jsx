import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Star, Sparkle, Clock, Camera, ChevronLeft, ChevronRight, Gamepad2, Target, AlarmClock,
  Hourglass, CircleCheck, ArrowLeftRight, Sun, Moon, MessageCircle, RotateCcw, Flame, Trophy, Images, Volume2,
} from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { bloques, iconos } from '../../data/catalogo'
import { textosNino } from '../../data/textosNino.js'
import { hoyISO, momentoDelDia, textoTiempo } from '../../utils/fechas'
import MomentoDia from '../../components/MomentoDia'
import Mascota from '../../components/Mascota'
import ModalEvidencia from '../../components/ModalEvidencia'
import ModalPasos from '../../components/ModalPasos'
import PantallaBloqueo from '../../components/PantallaBloqueo'
import PanelPremios from '../../components/PanelPremios'
import Celebracion from '../../components/Celebracion'
import IconoApp from '../../components/IconoApp'
import IconoSueno from '../../components/IconoSueno'
import { api } from '../../api'
import { esAppNativa, leerAppsInstaladas } from '../../utils/nativo'
import PermisosBloqueo from '../../components/PermisosBloqueo'
import { useLecturaPorPresion } from '../../hooks/useLecturaPorPresion'
import { hayVoz, hablar } from '../../utils/voz'
import '../../lector.css'
import '../../juego.css'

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

// Modo día / noche: se guarda en este teléfono. Si nunca se eligió, sigue la hora (día de 7 a 19 h).
const CLAVE_DIA = 'aster-modo-dia'
const leerModoDia = () => {
  try {
    const guardado = localStorage.getItem(CLAVE_DIA)
    if (guardado !== null) return guardado === '1'
  } catch { /* sin almacenamiento */ }
  const hora = new Date().getHours()
  return hora >= 7 && hora < 19
}

export default function VistaNino() {
  const { appsEn, actividadesDelDia, progresoApps, estrellas, racha, insignias, recompensas } = useAster()
  const [conFoto, setConFoto] = useState(null) // id de la actividad con el modal de foto abierto
  const [appAbierta, setAppAbierta] = useState(null)
  const [conPasos, setConPasos] = useState(null) // id del reto con su paso a paso abierto
  const [pasosFoto, setPasosFoto] = useState([]) // pasos que se recuerdan al tomar la foto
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
  const [modoDia, setModoDia] = useState(leerModoDia)
  const cambiarModoDia = () => {
    const nuevo = !modoDia
    setModoDia(nuevo)
    try { localStorage.setItem(CLAVE_DIA, nuevo ? '1' : '0') } catch { /* sin almacenamiento */ }
  }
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
  const medallas = insignias.filter((i) => i.ganada).length

  const retoConFoto = retos.find((a) => a.id === conFoto)
  const retoConPasos = retos.find((a) => a.id === conPasos)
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
  const celebrando = !conFoto && !conPasos && !appSeleccionada && !premiosAbierto ? pendiente : null
  const terminarCelebracion = () => {
    const nuevas = [...vistas, celebrando.clave]
    setVistas(nuevas)
    guardarVistas(nuevas)
  }

  const mover = (direccion) =>
    carrusel.current?.scrollBy({ left: direccion * carrusel.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <main ref={raiz} className={'contenido contenido--nino juego' + (modoDia ? ' juego--dia' : '') + (modoImagenes ? ' modo-imagenes' : '')}>
      {/* ---------- Barra de juego: estrellas, racha y medallas (abren "Mis premios") ---------- */}
      <header className="hud">
        <button className="hud__chip hud__chip--estrellas" onClick={() => setPremiosAbierto(true)} aria-label={t.juego.estrellas(estrellas)}>
          <span className="hud__icono"><Star size={22} /></span> {estrellas}
        </button>
        <button className="hud__chip hud__chip--racha" onClick={() => setPremiosAbierto(true)} aria-label={t.juego.racha(racha.actual)}>
          <span className="hud__icono"><Flame size={22} /></span> {racha.actual}
        </button>
        <button className="hud__chip hud__chip--medallas" onClick={() => setPremiosAbierto(true)} aria-label={t.juego.medallas(medallas)}>
          <span className="hud__icono"><Trophy size={20} /></span> {medallas}
        </button>
        <span className="hud__espacio" />
        {hayVoz() && (
          <button className="hud__boton" onClick={() => hablar(t.lector.ayuda)} aria-label={t.lector.ayuda}>
            <Volume2 size={22} />
          </button>
        )}
        <button className="hud__boton" onClick={cambiarModoDia} aria-label={modoDia ? t.juego.noche : t.juego.dia}>
          {modoDia ? <Moon size={22} /> : <Sun size={22} />}
        </button>
        <button className="hud__boton" aria-pressed={modoImagenes} onClick={cambiarModoImagenes}
          aria-label={modoImagenes ? t.lector.menosImagenes : t.lector.masImagenes}>
          <Images size={22} />
        </button>
      </header>

      <section className="cabecera">
        <Sparkle className="destello destello--1" size={18} aria-hidden="true" />
        <Sparkle className="destello destello--2" size={14} aria-hidden="true" />
        <Mascota />
        <div className="globo">
          <small className="solo-texto">{t.astri.titulo}</small>
          <p>{t.astri.mensaje({ total: retos.length, aprobadas, pendientes, otraFoto })}</p>
        </div>
      </section>

      {nativa && <PermisosBloqueo />}

      {/* ---------- Barra del día: una estrella por reto ---------- */}
      {retos.length > 0 && (
        <div className="nivel" aria-label={t.juego.barra(aprobadas, retos.length)}>
          <div className="nivel__estrellas">
            {retos.map((a) => (
              <span key={a.id} className={'nivel__estrella nivel__estrella--' + a.estado}><Star size={26} /></span>
            ))}
          </div>
          <strong>{aprobadas}/{retos.length}</strong>
        </div>
      )}

      {/* ---------- Carrusel de apps ---------- */}
      {progreso.length > 0 && (
      <section className="seccion" aria-labelledby="titulo-apps">
        <div className="seccion__cabecera">
          <h2 id="titulo-apps" className="titulo-con-icono"><Gamepad2 size={30} aria-hidden="true" /> {t.inicio.misApps}</h2>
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
            return (
              <button
                key={app.id}
                className={'app-carrusel' + (libre && motivo !== 'tiempo' ? ' app-carrusel--libre' : '')}
                onClick={() => setAppAbierta(app.id)}
                aria-label={t.appTarjeta.etiqueta(app.nombre, libre, hechas, requeridas.length)}
              >
                <span className="app-carrusel__candado">{libre && motivo !== 'tiempo' ? <Sun size={18} /> : <IconoSueno size={18} />}</span>
                <span className="app-carrusel__icono"><IconoApp app={app} size={40} strokeWidth={1.8} /></span>
                <strong>{app.nombre}</strong>
                {requeridas.length > 0 && (
                  <span className="pips" aria-hidden="true">
                    {requeridas.map((r, i) => <span key={r.id} className={i < hechas ? 'lleno' : ''} />)}
                  </span>
                )}
                {/* Con "más imágenes": un dibujo en lugar del texto */}
                <span className="solo-imagen app-carrusel__dibujo" aria-hidden="true">
                  {motivo === 'tiempo' ? <Moon size={30} />
                    : !libre ? <IconoSueno size={30} />
                    : restantes === null ? <Sun size={30} />
                    : <><Clock size={26} /> {Math.ceil(restantes / 60)}</>}
                </span>
                <small className="solo-texto">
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
      )}

      {/* ---------- Retos de hoy ---------- */}
      <section className="seccion" aria-labelledby="titulo-retos">
        <div className="seccion__cabecera">
          <h2 id="titulo-retos" className="titulo-con-icono"><Target size={30} aria-hidden="true" /> {t.inicio.misRetos}</h2>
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
                {a.estrellas > 0 && (
                  <span className="premio-reto" aria-label={t.inicio.valeEstrellas(a.estrellas)}>
                    {modoImagenes && a.estrellas <= 5
                      ? Array.from({ length: a.estrellas }, (_, i) => <Star key={i} size={16} />)
                      : <>+{a.estrellas} <Star size={16} /></>}
                  </span>
                )}
                <div className="actividad__icono"><Icono size={32} strokeWidth={1.9} /></div>
                <div className="actividad__info">
                  <h3>{a.nombre}</h3>
                  <div className="actividad__meta">
                    <MomentoDia momento={momentoDelDia(a.hora)} />
                    {despierta.length > 0 && (
                      <span className="meta-item meta-item--despierta">
                        <span className="solo-texto">{t.inicio.despiertas(despierta.length)}</span>
                        <AlarmClock className="solo-imagen" size={18} aria-label={t.inicio.despiertas(despierta.length)} />
                        {despierta.map((app) => <IconoApp key={app.id} app={app} size={16} />)}
                      </span>
                    )}
                  </div>
                  {repetir && (
                    <p className="mensaje-nino"><MessageCircle size={18} /> {a.mensaje}</p>
                  )}
                </div>
                {a.estado === 'pendiente' ? (
                  <button className="boton boton--chico" onClick={() => setConFoto(a.id)}
                    aria-label={repetir ? t.inicio.otraFoto : t.inicio.tomarFoto}>
                    {repetir
                      ? <><RotateCcw size={20} /> <span className="solo-texto">{t.inicio.otraFoto}</span></>
                      : <><Camera size={20} /> <span className="solo-texto">{t.inicio.tomarFoto}</span></>}
                  </button>
                ) : (
                  <span className={`estado estado--${a.estado}`} aria-label={t.inicio.estados[a.estado]}>
                    <EstadoIcono size={18} /> <span className="solo-texto">{t.inicio.estados[a.estado]}</span>
                  </span>
                )}
              </article>
            )
          })}
        </div>
      </section>

      {!nativa && (
        <Link to="/" className="cambiar-rol">
          <ArrowLeftRight size={16} /> Cambiar de rol
        </Link>
      )}

      {retoConFoto && (
        <ModalEvidencia actividad={retoConFoto} pasosPrevios={pasosFoto}
          alCerrar={() => { setConFoto(null); setPasosFoto([]) }} />
      )}
      {retoConPasos && (
        <ModalPasos actividad={retoConPasos} alCerrar={() => setConPasos(null)}
          alTomarFoto={(pasos) => { setConPasos(null); setPasosFoto(pasos); setConFoto(retoConPasos.id) }} />
      )}
      {appSeleccionada && (
        <PantallaBloqueo
          app={appSeleccionada.app}
          requeridas={appSeleccionada.requeridas}
          libre={appSeleccionada.libre}
          motivo={appSeleccionada.motivo}
          restantes={appSeleccionada.restantes}
          alCerrar={cerrarBloqueo}
          alVerPasos={(reto) => { cerrarBloqueo(); setConPasos(reto.id) }}
          alVerPremios={recompensas.activa ? () => { cerrarBloqueo(); setPremiosAbierto(true) } : undefined}
        />
      )}
      {premiosAbierto && <PanelPremios alCerrar={() => setPremiosAbierto(false)} />}
      {celebrando && <Celebracion celebracion={celebrando} alCerrar={terminarCelebracion} />}
    </main>
  )
}