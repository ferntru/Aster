import { useState } from 'react'
import { Lock, LockOpen, Clock, CircleDashed, Hourglass, CircleCheck } from 'lucide-react'
import { useActividades } from '../context/ActividadesContext'
import { appsBloqueadas } from '../data/actividades'
import Mascota from '../components/Mascota'
import PantallaBloqueo from '../components/PantallaBloqueo'

const iconosEstado = { pendiente: CircleDashed, revision: Hourglass, aprobada: CircleCheck }

function mensajeDeAstri(libres, total) {
  if (libres === total) return '¡Todas tus apps están despiertas! Disfruta tu tiempo.'
  if (libres === 0) return 'Tus apps están dormidas. ¡Cada reto aprobado las despierta!'
  return `${libres === 1 ? '¡Una app ya despertó!' : `¡${libres} apps ya despertaron!`} Sigue con las demás.`
}

export default function Apps() {
  const { actividades } = useActividades()
  const [abierta, setAbierta] = useState(null)

  const datos = appsBloqueadas.map((app) => {
    const requeridas = app.requiere.map((id) => actividades.find((a) => a.id === id))
    const hechas = requeridas.filter((r) => r.estado === 'aprobada').length
    return { app, requeridas, hechas, libre: hechas === requeridas.length }
  })
  const libres = datos.filter((d) => d.libre).length
  const seleccionada = datos.find((d) => d.app.id === abierta)

  return (
    <>
      <header className="cabecera">
        <Mascota />
        <div className="globo">
          <small>Astri dice</small>
          <p>{mensajeDeAstri(libres, datos.length)}</p>
        </div>
      </header>

      <section className="apps-grid">
        {datos.map(({ app, requeridas, hechas, libre }) => {
          const IconoApp = app.icono
          return (
            <article key={app.id} className={'tarjeta-app' + (libre ? ' tarjeta-app--libre' : '')}>
              <div className="tarjeta-app__cabecera">
                <div className="tarjeta-app__icono"><IconoApp size={40} strokeWidth={1.8} /></div>
                <div className="tarjeta-app__titulo">
                  <h2>{app.nombre}</h2>
                  <span className="meta-item"><Clock size={16} /> {app.minutos} min por ganar</span>
                </div>
                <span className="candado-grande">
                  {libre ? <LockOpen size={22} /> : <Lock size={22} />}
                </span>
              </div>

              <div className="avance">
                <div className="avance__valor" style={{ width: `${(hechas / requeridas.length) * 100}%` }} />
              </div>
              <p className="avance-texto">{hechas} de {requeridas.length} retos aprobados</p>

              <ul className="requisitos">
                {requeridas.map((r) => {
                  const IconoReto = r.icono
                  const IconoEstado = iconosEstado[r.estado]
                  return (
                    <li key={r.id} className={`requisito requisito--${r.estado}`}>
                      <IconoReto size={20} />
                      <span>{r.nombre}</span>
                      <IconoEstado size={20} />
                    </li>
                  )
                })}
              </ul>

              <button className={'boton' + (libre ? '' : ' boton--fantasma')} onClick={() => setAbierta(app.id)}>
                {libre ? <><LockOpen size={20} /> Abrir {app.nombre}</> : <><Lock size={20} /> Ver qué me falta</>}
              </button>
            </article>
          )
        })}
      </section>

      {seleccionada && (
        <PantallaBloqueo
          app={seleccionada.app}
          requeridas={seleccionada.requeridas}
          libre={seleccionada.libre}
          alCerrar={() => setAbierta(null)}
        />
      )}
    </>
  )
}