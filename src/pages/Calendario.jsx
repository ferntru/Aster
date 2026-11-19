import { actividadesHoy, appsBloqueadas, bloques, textoEstado } from '../data/actividades'

const NOMBRES_DIA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function diasDeLaSemana(hoy) {
  const indice = (hoy.getDay() + 6) % 7 // lunes = 0
  return NOMBRES_DIA.map((nombre, i) => {
    const fecha = new Date(hoy)
    fecha.setDate(hoy.getDate() - indice + i)
    return { nombre, numero: fecha.getDate(), esHoy: i === indice }
  })
}

export default function Calendario() {
  const hoy = new Date()
  const fechaTexto = hoy.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

  const total = actividadesHoy.length
  const aprobadas = actividadesHoy.filter((a) => a.estado === 'aprobada').length
  const porcentaje = Math.round((aprobadas / total) * 100)

  return (
    <>
      <header className="encabezado">
        <div>
          <h1>¡Hola, David! 👋</h1>
          <p>{fechaTexto}</p>
        </div>
        <div className="estrellas">⭐ {aprobadas * 3}</div>
      </header>

      <section className="semana">
        {diasDeLaSemana(hoy).map((d) => (
          <div key={d.nombre} className={'dia' + (d.esHoy ? ' dia--hoy' : '')}>
            <small>{d.nombre}</small>
            {d.numero}
          </div>
        ))}
      </section>

      <div className="calendario">
        <section className="lista">
          {actividadesHoy.map((a) => (
            <article
              key={a.id}
              className="actividad"
              style={{ '--color': bloques[a.bloque].color }}
            >
              <div className="actividad__icono">{a.icono}</div>
              <div className="actividad__info">
                <h3>{a.nombre}</h3>
                <p>{a.hora} · {bloques[a.bloque].nombre}</p>
              </div>
              <span className={`estado estado--${a.estado}`}>{textoEstado[a.estado]}</span>
              {a.estado === 'pendiente' && <button className="boton">📸 Tomar foto</button>}
            </article>
          ))}
        </section>

        <aside className="tarjeta">
          <h2>Tus apps</h2>
          <div className="progreso">
            <div className="progreso__barra" style={{ width: `${porcentaje}%` }} />
          </div>
          <p className="progreso__texto">
            {aprobadas} de {total} actividades listas. ¡Ya casi!
          </p>
          {appsBloqueadas.map((app) => (
            <div key={app.id} className="app-bloqueada">
              <span className="app-bloqueada__icono">{app.icono}</span>
              <span className="app-bloqueada__nombre">{app.nombre}</span>
              <span className="candado">🔒</span>
            </div>
          ))}
        </aside>
      </div>
    </>
  )
}