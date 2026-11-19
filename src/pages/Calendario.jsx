import { useState } from 'react'
import {
  Star, Sparkle, Clock, Camera, Lock, LockOpen,
  CircleDashed, Hourglass, CircleCheck,
} from 'lucide-react'
import { useActividades } from '../context/ActividadesContext'
import { appsBloqueadas, bloques, textoEstado } from '../data/actividades'
import ModalEvidencia from '../components/ModalEvidencia'
import Mascota from '../components/Mascota'

const NOMBRES_DIA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const iconosEstado = { pendiente: CircleDashed, revision: Hourglass, aprobada: CircleCheck }

function diasDeLaSemana(hoy) {
  const indice = (hoy.getDay() + 6) % 7 // lunes = 0
  return NOMBRES_DIA.map((nombre, i) => {
    const fecha = new Date(hoy)
    fecha.setDate(hoy.getDate() - indice + i)
    return { nombre, numero: fecha.getDate(), esHoy: i === indice }
  })
}

function mensajeDeAstri(total, aprobadas, pendientes) {
  if (aprobadas === total) return '¡Lo lograste! Ganaste todas tus estrellas de hoy.'
  if (pendientes === 0) return '¡Enviaste todo! Ahora mamá y papá lo revisan.'
  if (pendientes === total) return `¡Despegamos! Hoy hay ${total} retos esperándote.`
  return `¡Vas muy bien! ${pendientes === 1 ? 'Te falta 1 reto' : `Te faltan ${pendientes} retos`} por hacer.`
}

export default function Calendario() {
  const { actividades, estrellas } = useActividades()
  const [seleccionada, setSeleccionada] = useState(null)

  const total = actividades.length
  const aprobadas = actividades.filter((a) => a.estado === 'aprobada').length
  const pendientes = actividades.filter((a) => a.estado === 'pendiente').length

  const radio = 64
  const circunferencia = 2 * Math.PI * radio
  const desplazamiento = circunferencia * (1 - aprobadas / total)

  const actividadAbierta = actividades.find((a) => a.id === seleccionada)

  return (
    <>
      <header className="cabecera">
        <Sparkle className="destello destello--1" size={18} aria-hidden="true" />
        <Sparkle className="destello destello--2" size={14} aria-hidden="true" />
        <Mascota />
        <div className="globo">
          <small>Astri dice:</small>
          <p>{mensajeDeAstri(total, aprobadas, pendientes)}</p>
        </div>
        <div className="chip-estrellas">
          <Star size={24} /> {estrellas}
        </div>
      </header>

      <section className="semana">
        {diasDeLaSemana(new Date()).map((d) => (
          <div key={d.nombre} className={'dia' + (d.esHoy ? ' dia--hoy' : '')}>
            <small>{d.nombre}</small>
            <strong>{d.numero}</strong>
          </div>
        ))}
      </section>

      <div className="calendario">
        <section className="lista">
          {actividades.map((a) => {
            const Icono = a.icono
            const IconoEstado = iconosEstado[a.estado]
            return (
              <article key={a.id} className="actividad" style={{ '--color': bloques[a.bloque].color }}>
                <div className="actividad__icono"><Icono size={32} strokeWidth={1.9} /></div>
                <div className="actividad__info">
                  <h3>{a.nombre}</h3>
                  <div className="actividad__meta">
                    <span className="meta-item"><Clock size={16} /> {a.hora}</span>
                    <span className="meta-item"><span className="punto" /> {bloques[a.bloque].nombre}</span>
                  </div>
                </div>
                <span className={`estado estado--${a.estado}`}>
                  <IconoEstado size={18} /> {textoEstado[a.estado]}
                </span>
                {a.estado === 'pendiente' && (
                  <button className="boton boton--chico" onClick={() => setSeleccionada(a.id)}>
                    <Camera size={20} /> Tomar foto
                  </button>
                )}
              </article>
            )
          })}
        </section>

        <aside className="panel">
          <h2>Tu avance de hoy</h2>
          <div className="anillo">
            <svg width="156" height="156" viewBox="0 0 156 156">
              <defs>
                <linearGradient id="anilloGradiente" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" style={{ stopColor: 'var(--primario)' }} />
                  <stop offset="100%" style={{ stopColor: 'var(--salvia)' }} />
                </linearGradient>
              </defs>
              <circle className="anillo__fondo" cx="78" cy="78" r={radio} fill="none" strokeWidth="14" />
              <circle
                className="anillo__valor"
                cx="78" cy="78" r={radio}
                fill="none" strokeWidth="14" strokeLinecap="round"
                stroke="url(#anilloGradiente)"
                strokeDasharray={circunferencia}
                strokeDashoffset={desplazamiento}
              />
            </svg>
            <div className="anillo__centro">
              <strong>{aprobadas}/{total}</strong>
              <span>listas</span>
            </div>
          </div>
          <p className="panel__mensaje">
            {aprobadas === total ? '¡Todo listo por hoy!' : 'Cada reto aprobado cuenta.'}
          </p>

          {appsBloqueadas.map((app) => {
            const IconoApp = app.icono
            const hechas = app.requiere.filter(
              (id) => actividades.find((a) => a.id === id)?.estado === 'aprobada',
            ).length
            const libre = hechas === app.requiere.length
            return (
              <div key={app.id} className={'app' + (libre ? ' app--libre' : '')}>
                <div className="app__icono"><IconoApp size={24} /></div>
                <div className="app__info">
                  <strong>{app.nombre}</strong>
                  <small>{libre ? 'Disponible' : `${hechas} de ${app.requiere.length} actividades`}</small>
                </div>
                <div className="app__candado">
                  {libre ? <LockOpen size={18} /> : <Lock size={18} />}
                </div>
              </div>
            )
          })}
        </aside>
      </div>

      {actividadAbierta && (
        <ModalEvidencia actividad={actividadAbierta} alCerrar={() => setSeleccionada(null)} />
      )}
    </>
  )
}