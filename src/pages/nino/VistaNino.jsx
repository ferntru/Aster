import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Star, Sparkle, Clock, Camera, Lock, LockOpen, ChevronLeft, ChevronRight,
  Hourglass, CircleCheck, ArrowLeftRight, MessageCircle, RotateCcw,
} from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { bloques, iconos } from '../../data/catalogo'
import { hoyISO, formatoHora } from '../../utils/fechas'
import Mascota from '../../components/Mascota'
import ModalEvidencia from '../../components/ModalEvidencia'
import PantallaBloqueo from '../../components/PantallaBloqueo'
import IconoApp from '../../components/IconoApp'
import { api } from '../../api'
import { esAppNativa, leerAppsInstaladas } from '../../utils/nativo'
import PermisosBloqueo from '../../components/PermisosBloqueo'
import { textoTiempo } from '../../utils/fechas'

// Textos para niños desde 7 años: frases cortas, solo lo esencial
const estadosNino = {
  revision: { texto: 'Esperando', Icono: Hourglass },
  aprobada: { texto: '¡Hecho!', Icono: CircleCheck },
}

function mensajeDeAstri(total, aprobadas, pendientes, otraFoto) {
  if (otraFoto > 0) return 'Tienes un mensaje. Mira abajo.'
  if (total === 0) return '¡Hoy es día libre!'
  if (aprobadas === total) return '¡Lo lograste!'
  if (pendientes === 0) return '¡Listo! Ya lo van a ver.'
  if (pendientes === total) return `¡Hola! Hoy tienes ${total} retos.`
  return `¡Muy bien! ${pendientes === 1 ? 'Te falta 1.' : `Te faltan ${pendientes}.`}`
}

export default function VistaNino() {
  const { appsEn, actividadesDelDia, progresoApps, estrellas } = useAster()
  const [conFoto, setConFoto] = useState(null) // id de la actividad con el modal de foto abierto
  const [appAbierta, setAppAbierta] = useState(null)
  // En Android, la pantalla de bloqueo del teléfono abre Aster con ?bloqueo=paquete
  const [parametros, setParametros] = useSearchParams()
  const paqueteBloqueo = parametros.get('bloqueo')
  const nativa = esAppNativa()
  const carrusel = useRef(null)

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

  const mover = (direccion) =>
    carrusel.current?.scrollBy({ left: direccion * carrusel.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <main className="contenido contenido--nino">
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
          <small>Astri dice:</small>
          <p>{mensajeDeAstri(retos.length, aprobadas, pendientes, otraFoto)}</p>
        </div>
        <div className="chip-estrellas" aria-label={`${estrellas} estrellas`}>
          <Star size={24} /> {estrellas}
        </div>
      </header>

      {nativa && <PermisosBloqueo />}

      {/* ---------- Carrusel de apps ---------- */}
      <section className="seccion" aria-labelledby="titulo-apps">
        <div className="seccion__cabecera">
          <h2 id="titulo-apps">Mis apps</h2>
          <div className="carrusel__flechas">
            <button className="boton-icono" onClick={() => mover(-1)} aria-label="Ver apps anteriores">
              <ChevronLeft size={22} />
            </button>
            <button className="boton-icono" onClick={() => mover(1)} aria-label="Ver más apps">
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
                aria-label={`${app.nombre}: ${libre ? 'desbloqueada' : `${hechas} de ${requeridas.length} retos`}`}
              >
                <span className="app-carrusel__candado">{libre && motivo !== 'tiempo' ? <LockOpen size={18} /> : <Lock size={18} />}</span>
                <span className="app-carrusel__icono"><IconoApp app={app} size={40} strokeWidth={1.8} /></span>
                <strong>{app.nombre}</strong>
                <span className="avance"><span className="avance__valor" style={{ width: `${porcentaje}%` }} /></span>
                <small>
                  {motivo === 'tiempo' ? 'Sin tiempo hoy'
                    : !libre ? `${hechas} de ${requeridas.length}`
                    : restantes === null ? '¡Libre!'
                    : `¡Lista! ${textoTiempo(restantes)}`}
                </small>
              </button>
            )
          })}
        </div>
      </section>

      {/* ---------- Retos de hoy ---------- */}
      <section className="seccion" aria-labelledby="titulo-retos">
        <div className="seccion__cabecera">
          <h2 id="titulo-retos">Mis retos</h2>
          <span className="seccion__cuenta">{aprobadas} de {retos.length}</span>
        </div>

        {retos.length === 0 && <p className="vacio-chico">Hoy no hay retos.</p>}

        <div className="lista">
          {retos.map((a) => {
            const Icono = iconos[a.icono]
            const estado = estadosNino[a.estado]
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
                      <span className="meta-item meta-item--estrellas" aria-label={`Vale ${a.estrellas} estrellas`}>
                        <Star size={16} /> {a.estrellas}
                      </span>
                    )}
                    {despierta.length > 0 && (
                      <span className="meta-item" title="Apps que despierta">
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
                    {repetir ? <><RotateCcw size={20} /> Otra foto</> : <><Camera size={20} /> Tomar foto</>}
                  </button>
                ) : (
                  <span className={`estado estado--${a.estado}`}>
                    <estado.Icono size={18} /> {estado.texto}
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
        />
      )}
    </main>
  )
}
