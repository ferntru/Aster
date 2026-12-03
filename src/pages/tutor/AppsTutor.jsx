import { useEffect, useState } from 'react'
import {
  Plus, Pencil, Trash, CircleCheck, Clock, X, Smartphone, Info, Check, CalendarClock, ListChecks, RefreshCw, Search,
} from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { appsInstaladas } from '../../data/dispositivo'
import IconoApp from '../../components/IconoApp'
import { hoyISO, mananaISO, fechaLarga } from '../../utils/fechas'
import { ultimaVersion, cambioPendiente, yaEmpezo, versionEn } from '../../utils/versiones'

const MINUTOS_RAPIDOS = [15, 20, 30, 45, 60, 90]

function ElegirMinutos({ valor, alCambiar }) {
  return (
    <fieldset className="campo">
      <legend>Tiempo que se desbloquea al cumplir la meta del día</legend>
      <div className="chips chips--elegir">
        {MINUTOS_RAPIDOS.map((m) => (
          <button key={m} type="button" className={'chip chip--opcion' + (valor === m ? ' activo' : '')} onClick={() => alCambiar(m)}>
            {m} min
          </button>
        ))}
      </div>
      <label className="campo campo--interno campo--corto">
        <span>Otro (minutos)</span>
        <input type="number" min={5} max={240} step={5} value={valor}
          onChange={(e) => alCambiar(Math.max(0, Math.min(240, Number(e.target.value) || 0)))} />
      </label>
    </fieldset>
  )
}

// Modal para agregar una app detectada en el dispositivo (simulado) o cambiar sus minutos
function ModalApp({ app, alCerrar }) {
  const { apps, agregarApp, editarApp, infoApp, appsDispositivo, dispositivoActualizado } = useAster()
  const editando = Boolean(app)
  // Con la app de Android conectada la lista es la real del teléfono; si no, la de ejemplo
  const reales = appsDispositivo.length > 0
  const [paso, setPaso] = useState(editando ? 'minutos' : reales ? 'lista' : 'buscando') // buscando | lista | minutos
  const [busqueda, setBusqueda] = useState('')
  const [paquete, setPaquete] = useState(app?.paquete ?? null)
  const [minutos, setMinutos] = useState(editando ? ultimaVersion(app).minutos : 30)

  // Simula la búsqueda de apps instaladas en el dispositivo del niño
  useEffect(() => {
    if (paso !== 'buscando') return
    const t = setTimeout(() => setPaso('lista'), 1400)
    return () => clearTimeout(t)
  }, [paso])

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  const lista = (reales ? appsDispositivo : appsInstaladas)
    .filter((a) => a.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()))
    // Las del sistema (Ajustes, Teléfono…) al final
    .sort((a, b) => (a.tipo === 'Del sistema') - (b.tipo === 'Del sistema'))
  const actualizado = dispositivoActualizado &&
    new Date(dispositivoActualizado).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).replace(/\.$/, '')

  const yaAgregada = (p) => apps.some((a) => a.paquete === p && !ultimaVersion(a).eliminada)
  const info = paquete && infoApp(paquete)

  const guardar = () => {
    if (minutos < 5) return
    if (editando) editarApp(app.id, minutos)
    else agregarApp(paquete, minutos)
    alCerrar(editando ? 'editada' : 'agregada', { nombre: info.nombre, minutos })
  }

  return (
    <div className="cortina" onClick={(e) => e.target === e.currentTarget && alCerrar()} role="dialog" aria-modal="true"
      aria-label={editando ? 'Editar app' : 'Agregar app'}>
      <div className="modal">
        <header className="modal__cabecera">
          <h2>{editando ? `Editar ${info.nombre}` : 'Agregar app'}</h2>
          <button className="boton-icono" onClick={() => alCerrar()} aria-label="Cerrar"><X size={22} /></button>
        </header>

        {paso === 'buscando' && (
          <div className="revisando">
            <div className="giro" />
            <h3>Buscando apps instaladas…</h3>
            <p>Revisando el dispositivo de David.</p>
          </div>
        )}

        {paso === 'lista' && (
          <>
            {reales ? (
              <p className="pista pista--real">
                <Smartphone size={20} />
                <span>
                  <strong>{appsDispositivo.length} apps del teléfono de David.</strong> Revisada: {actualizado}.
                  La lista se actualiza cada vez que David abre Aster en su teléfono.
                </span>
              </p>
            ) : (
              <p className="pista pista--simulado">
                <Info size={20} />
                <span>
                  <strong>Simulado.</strong> Todavía no se conecta el teléfono de David. Esta lista es de ejemplo;
                  al abrir la app de Aster en su teléfono aparecerán sus apps reales.
                </span>
              </p>
            )}
            {reales && (
              <label className="buscador">
                <Search size={18} />
                <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar app" aria-label="Buscar app" />
              </label>
            )}
            <div className="instaladas">
              {lista.map((a) => {
                const agregada = yaAgregada(a.paquete)
                return (
                  <button key={a.paquete} className="instalada" disabled={agregada}
                    onClick={() => { setPaquete(a.paquete); setPaso('minutos') }}>
                    <span className="app-icono"><IconoApp app={a} size={a.imagen ? 34 : 22} /></span>
                    <span className="instalada__texto">
                      <strong>{a.nombre}</strong>
                      <small>{a.tipo}</small>
                    </span>
                    {agregada ? <span className="chip">Ya está en Aster</span> : <Plus size={20} />}
                  </button>
                )
              })}
            </div>
            {lista.length === 0 && <p className="vacio-chico">No hay apps con ese nombre.</p>}
            {!reales && (
              <button className="boton boton--fantasma boton--ancho" onClick={() => setPaso('buscando')}>
                <RefreshCw size={18} /> Buscar de nuevo
              </button>
            )}
          </>
        )}

        {paso === 'minutos' && (
          <div className="formulario">
            <div className="app-elegida">
              <span className="app-icono app-icono--grande"><IconoApp app={info} size={info.imagen ? 44 : 30} /></span>
              <div>
                <strong>{info.nombre}</strong>
                <small>{info.tipo}</small>
              </div>
            </div>
            <ElegirMinutos valor={minutos} alCambiar={setMinutos} />
            {minutos < 5 && <small className="error">Pon al menos 5 minutos.</small>}
            <p className="pista">
              <Info size={20} />
              <span>
                {editando && yaEmpezo(app)
                  ? `El cambio aplica desde mañana (${fechaLarga(mananaISO())}). Hoy se respeta el tiempo actual.`
                  : `La app quedará bloqueada a partir de mañana (${fechaLarga(mananaISO())}).`}
              </span>
            </p>
            <div className="acciones">
              {!editando && (
                <button className="boton boton--fantasma" onClick={() => setPaso('lista')}>Elegir otra</button>
              )}
              <button className="boton" onClick={guardar} disabled={minutos < 5}>
                <Check size={20} /> {editando ? 'Guardar cambios' : 'Agregar app'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AppsTutor() {
  const { apps, actividades, quitarApp, infoApp, progresoApps } = useAster()
  const [modal, setModal] = useState(null) // null | { app: null | app }
  const [aviso, setAviso] = useState(null)
  const hoy = hoyISO()
  const manana = mananaISO()
  const hoyPorApp = progresoApps(hoy)

  const visibles = apps.filter((a) => {
    const ultima = ultimaVersion(a)
    return !ultima.eliminada || (yaEmpezo(a) && ultima.desde > hoy)
  })

  // Cuántas actividades (vigentes desde mañana) desbloquean cada app
  const actividadesQueDesbloquean = (idApp) =>
    actividades.filter((act) => versionEn(act, manana)?.apps.includes(idApp)).length

  const cerrar = (resultado, datos) => {
    setModal(null)
    if (resultado === 'agregada') setAviso(`${datos.nombre} se agregó con ${datos.minutos} min. Queda bloqueada desde mañana.`)
    if (resultado === 'editada') setAviso(`${datos.nombre} ahora desbloquea ${datos.minutos} min, desde mañana.`)
  }

  const confirmarQuitar = (app) => {
    const { nombre } = infoApp(app.paquete)
    const texto = yaEmpezo(app)
      ? `¿Dejar de controlar ${nombre}? Hoy sigue igual y desde mañana ya no estará bloqueada.`
      : `¿Quitar ${nombre}? Todavía no empieza, así que se borrará.`
    if (window.confirm(texto)) {
      quitarApp(app.id)
      setAviso(`${nombre} se quitó.`)
    }
  }

  return (
    <div className="pagina-lista">
      <header className="pagina-lista__cabecera">
        <div>
          <h1>Apps</h1>
          <p>Apps del teléfono de David que se desbloquean al cumplir sus retos.</p>
        </div>
        <button className="boton" onClick={() => setModal({ app: null })}>
          <Plus size={20} /> Agregar app
        </button>
      </header>

      {aviso && <p className="exito" role="status"><CircleCheck size={20} /> {aviso}</p>}

      <div className="apps-tutor">
        {visibles.map((app) => {
          const info = infoApp(app.paquete)
          const ultima = ultimaVersion(app)
          const actual = versionEn(app, hoy)
          const pendiente = cambioPendiente(app)
          const cuantas = actividadesQueDesbloquean(app.id)
          const deHoy = hoyPorApp.find((p) => p.id === app.id)
          return (
            <article key={app.id} className={'tarjeta app-tutor' + (ultima.eliminada ? ' actividad-tutor--quitada' : '')}>
              <div className="app-tutor__cabecera">
                <span className="app-icono app-icono--grande"><IconoApp app={info} size={info.imagen ? 44 : 30} /></span>
                <div className="app-tutor__titulo">
                  <h3>{info.nombre}</h3>
                  <small><Smartphone size={14} /> {info.tipo}</small>
                </div>
                {!ultima.eliminada && (
                  <div className="actividad-tutor__acciones">
                    <button className="boton-icono" onClick={() => setModal({ app })} aria-label={`Editar ${info.nombre}`}>
                      <Pencil size={18} />
                    </button>
                    <button className="boton-icono boton-icono--peligro" onClick={() => confirmarQuitar(app)} aria-label={`Quitar ${info.nombre}`}>
                      <Trash size={18} />
                    </button>
                  </div>
                )}
              </div>
              <p className="app-tutor__minutos">
                <Clock size={18} /> <strong>{(actual ?? ultima).minutos} min</strong> al cumplir la meta del día
              </p>
              {deHoy && deHoy.requeridas.length > 0 && (
                <p className="app-tutor__detalle">
                  <Smartphone size={16} /> Hoy: {deHoy.motivo === 'retos'
                    ? `bloqueada (${deHoy.hechas} de ${deHoy.requeridas.length} retos aprobados)`
                    : `usó ${Math.round(deHoy.usados / 60)} de ${deHoy.minutos} min${deHoy.motivo === 'tiempo' ? ' (sin tiempo)' : ''}`}
                </p>
              )}
              <p className="app-tutor__detalle"><ListChecks size={16} /> {cuantas} {cuantas === 1 ? 'actividad la desbloquea' : 'actividades la desbloquean'}</p>
              <div className="chips">
                {cuantas === 0 && !ultima.eliminada && (
                  <span className="chip chip--alerta">Sin actividades: no se bloqueará</span>
                )}
                {!yaEmpezo(app) && <span className="chip chip--aviso"><CalendarClock size={14} /> Empieza el {fechaLarga(ultima.desde)}</span>}
                {ultima.eliminada && <span className="chip chip--alerta">Se quita desde el {fechaLarga(ultima.desde)}</span>}
                {pendiente && !ultima.eliminada && (
                  <span className="chip chip--aviso"><CalendarClock size={14} /> {ultima.minutos} min desde el {fechaLarga(pendiente)}</span>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {modal && <ModalApp app={modal.app} alCerrar={cerrar} />}
    </div>
  )
}
