import { useState } from 'react'
import { Clock, Plus, Repeat, Star, Pencil, Trash, CircleCheck, CalendarClock, Funnel } from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { bloques, iconos } from '../../data/catalogo'
import { hoyISO, fechaLarga, formatoHora, describirRepeticion } from '../../utils/fechas'
import { ultimaVersion, cambioPendiente, yaEmpezo } from '../../utils/versiones'
import FormularioActividad from '../../components/FormularioActividad'
import InterruptorCambios from '../../components/InterruptorCambios'

export default function ActividadesTutor() {
  const { apps, actividades, quitarActividad, infoApp, cambiosManana } = useAster()
  const cuando = cambiosManana ? 'de mañana en adelante' : 'desde hoy'
  const [formulario, setFormulario] = useState(null) // null | { actividad: null | actividad }
  const [aviso, setAviso] = useState(null)
  const [categoria, setCategoria] = useState('todas')
  const [appFiltro, setAppFiltro] = useState('todas')

  const hoy = hoyISO()

  // Lo que se muestra de cada actividad es su versión más nueva
  const filas = actividades
    .map((a) => ({ a, v: ultimaVersion(a) }))
    .filter(({ a, v }) => {
      // No se muestran las de día único que ya pasaron ni las quitadas que ya no aplican
      if (v.eliminada && (!yaEmpezo(a) || v.desde <= hoy)) return false
      if (!v.eliminada && v.repeticion.tipo === 'unica' && v.repeticion.fecha < hoy) return false
      return true
    })
    .filter(({ v }) => categoria === 'todas' || v.bloque === categoria)
    .filter(({ v }) => appFiltro === 'todas' || v.apps.includes(Number(appFiltro)))
    .sort((x, y) => x.v.hora.localeCompare(y.v.hora))

  const cerrarFormulario = (resultado, datos) => {
    setFormulario(null)
    if (resultado === 'agregada') setAviso(`"${datos.nombre}" se agregó. Empieza el ${fechaLarga(datos.desde)}.`)
    if (resultado === 'editada') setAviso(`"${datos.nombre}" se actualizó. Los cambios aplican ${cuando}.`)
  }

  const confirmarQuitar = (a, v) => {
    const texto = yaEmpezo(a)
      ? (cambiosManana ? `¿Quitar "${v.nombre}"? Hoy sigue igual y deja de aparecer desde mañana.` : `¿Quitar "${v.nombre}"? Deja de aparecer desde hoy.`)
      : `¿Quitar "${v.nombre}"? Todavía no empieza, así que se borrará.`
    if (window.confirm(texto)) {
      quitarActividad(a.id)
      setAviso(`"${v.nombre}" se quitó.`)
    }
  }

  return (
    <div className="pagina-lista">
      <header className="pagina-lista__cabecera">
        <div>
          <h1>Actividades</h1>
          <p>Lo que agregues o cambies aplica {cuando}.</p>
        </div>
        <button className="boton" onClick={() => setFormulario({ actividad: null })}>
          <Plus size={20} /> Nueva actividad
        </button>
      </header>

      <InterruptorCambios />

      {aviso && <p className="exito" role="status"><CircleCheck size={20} /> {aviso}</p>}

      <div className="filtros tarjeta">
        <span className="filtros__titulo"><Funnel size={18} /> Filtrar</span>
        <div className="filtro-chips">
          <button className={'chip chip--opcion' + (categoria === 'todas' ? ' activo' : '')} onClick={() => setCategoria('todas')}>
            Todas
          </button>
          {Object.entries(bloques).map(([clave, b]) => (
            <button key={clave} className={'chip chip--opcion' + (categoria === clave ? ' activo' : '')}
              onClick={() => setCategoria(clave)} style={{ '--color': b.color }}>
              <span className="punto" /> {b.nombre}
            </button>
          ))}
        </div>
        <label className="filtros__app">
          <span>Desbloquea</span>
          <select value={appFiltro} onChange={(e) => setAppFiltro(e.target.value)}>
            <option value="todas">Cualquier app</option>
            {apps.filter((app) => !ultimaVersion(app).eliminada).map((app) => <option key={app.id} value={app.id}>{infoApp(app.paquete).nombre}</option>)}
          </select>
        </label>
      </div>

      <p className="pagina-lista__cuenta">{filas.length} {filas.length === 1 ? 'actividad' : 'actividades'}</p>

      <div className="lista">
        {filas.map(({ a, v }) => {
          const Icono = iconos[v.icono]
          const pendiente = cambioPendiente(a)
          const inicio = !yaEmpezo(a) ? v.desde : null
          const editable = !v.eliminada && !(v.repeticion.tipo === 'unica' && v.repeticion.fecha <= hoy)
          const nombresApps = apps.filter((app) => v.apps.includes(app.id)).map((app) => infoApp(app.paquete).nombre)
          return (
            <article key={a.id} className={'tarjeta actividad-tutor' + (v.eliminada ? ' actividad-tutor--quitada' : '')}
              style={{ '--color': bloques[v.bloque].color }}>
              <div className="actividad-tutor__fila">
                <div className="actividad__icono actividad__icono--chico"><Icono size={24} /></div>
                <div className="actividad__info">
                  <h3>{v.nombre}</h3>
                  <div className="actividad__meta">
                    <span className="meta-item"><Clock size={15} /> {formatoHora(v.hora)}</span>
                    <span className="meta-item"><span className="punto" /> {bloques[v.bloque].nombre}</span>
                    <span className="meta-item meta-item--estrellas">
                      <Star size={15} /> {v.estrellas > 0 ? v.estrellas : 'Sin estrellas'}
                    </span>
                    <span className="meta-item"><Repeat size={15} /> {describirRepeticion(v, inicio)}</span>
                  </div>
                  <div className="chips">
                    {nombresApps.map((nombre) => <span key={nombre} className="chip">{nombre}</span>)}
                    {v.eliminada && <span className="chip chip--alerta">Se quita desde el {fechaLarga(v.desde)}</span>}
                    {pendiente && !v.eliminada && (
                      <span className="chip chip--aviso"><CalendarClock size={14} /> Cambios desde el {fechaLarga(pendiente)}</span>
                    )}
                  </div>
                </div>
                {editable && (
                  <div className="actividad-tutor__acciones">
                    <button className="boton-icono" onClick={() => setFormulario({ actividad: a })} aria-label={`Editar ${v.nombre}`}>
                      <Pencil size={18} />
                    </button>
                    <button className="boton-icono boton-icono--peligro" onClick={() => confirmarQuitar(a, v)} aria-label={`Quitar ${v.nombre}`}>
                      <Trash size={18} />
                    </button>
                  </div>
                )}
              </div>
            </article>
          )
        })}
        {filas.length === 0 && <p className="tarjeta vacio-chico">No hay actividades con estos filtros.</p>}
      </div>

      {formulario && <FormularioActividad actividad={formulario.actividad} alCerrar={cerrarFormulario} />}
    </div>
  )
}
