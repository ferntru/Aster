import { useEffect, useState } from 'react'
import {
  X, Search, Plus, Star, Repeat, CalendarDays, CalendarClock, ArrowLeft, Info, Save,
} from 'lucide-react'
import { useAster } from '../context/AsterContext'
import { bloques, iconos, iconosActividad } from '../data/catalogo'
import IconoApp from './IconoApp'
import { plantillas } from '../data/plantillas'
import { INICIALES_DIA, NOMBRES_DIA_LARGO, fechaLarga, hoyISO } from '../utils/fechas'
import { ultimaVersion, yaEmpezo } from '../utils/versiones'

const tiposRepeticion = [
  { valor: 'diaria',  texto: 'Todos los días', Icono: Repeat },
  { valor: 'semanal', texto: 'Personalizado',  Icono: CalendarDays },
  { valor: 'unica',   texto: 'Día único',      Icono: CalendarClock },
]

// inicio = primer día en que puede aplicar algo nuevo (mañana, o hoy si el tutor apagó la espera)
const vacio = (inicio) => ({
  nombre: '', icono: 'libro', bloque: 'escuela', hora: '17:00', evidenciaEsperada: '', estrellas: 2,
  tipo: 'diaria', dias: [], fecha: inicio, desde: inicio, apps: [],
})

// Convierte una actividad guardada en los campos del formulario
function desdeActividad(actividad, inicio) {
  const v = ultimaVersion(actividad)
  return {
    ...vacio(inicio),
    nombre: v.nombre, icono: v.icono, bloque: v.bloque, hora: v.hora,
    evidenciaEsperada: v.evidenciaEsperada, estrellas: v.estrellas ?? 0, apps: [...v.apps],
    tipo: v.repeticion.tipo,
    dias: v.repeticion.dias ? [...v.repeticion.dias] : [],
    fecha: v.repeticion.fecha && v.repeticion.fecha > inicio ? v.repeticion.fecha : inicio,
    desde: v.desde && v.desde > inicio ? v.desde : inicio,
  }
}

/*
  Modal para crear (desde el catálogo de 60 o desde cero) o editar una actividad.
  actividad = null -> crear
*/
export default function FormularioActividad({ actividad, alCerrar }) {
  const { appsEn, agregarActividad, editarActividad, cambiosManana, inicioCambios } = useAster()
  const editando = Boolean(actividad)
  const empezada = editando && yaEmpezo(actividad)
  const manana = inicioCambios // primer día permitido (mañana u hoy, según el interruptor del tutor)
  const desdeCuando = cambiosManana ? 'mañana' : 'hoy'
  const apps = appsEn(manana)

  const [paso, setPaso] = useState(editando ? 'formulario' : 'catalogo')
  const [f, setF] = useState(() => (editando ? desdeActividad(actividad, manana) : vacio(manana)))
  const [errores, setErrores] = useState({})
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('todas')

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  // Al corregir un campo se quita su mensaje de error
  const limpiarError = (campo) =>
    setErrores((anteriores) => {
      const resto = { ...anteriores }
      delete resto[campo]
      return resto
    })
  const poner = (campo, valor) => {
    limpiarError(campo === 'tipo' ? 'dias' : campo)
    setF((anterior) => ({ ...anterior, [campo]: valor }))
  }
  const alternar = (campo, valor) => {
    limpiarError(campo)
    setF((anterior) => ({
      ...anterior,
      [campo]: anterior[campo].includes(valor)
        ? anterior[campo].filter((x) => x !== valor)
        : [...anterior[campo], valor],
    }))
  }

  const usarPlantilla = (plantilla) => {
    setF({ ...vacio(), ...plantilla })
    setPaso('formulario')
  }

  const validar = () => {
    const e = {}
    if (!f.nombre.trim()) e.nombre = 'Escribe el nombre de la actividad.'
    if (!f.evidenciaEsperada.trim()) e.evidenciaEsperada = 'Describe qué debe verse en la foto.'
    if (f.tipo === 'semanal' && f.dias.length === 0) e.dias = 'Elige al menos un día de la semana.'
    if (f.tipo === 'unica' && (!f.fecha || f.fecha < manana)) e.fecha = `Elige una fecha a partir de ${desdeCuando}.`
    if (f.tipo !== 'unica' && !empezada && (!f.desde || f.desde < manana)) e.desde = `Solo se puede empezar a partir de ${desdeCuando}.`
    if (f.apps.length === 0) e.apps = 'Elige al menos una app que se desbloquee.'
    return e
  }

  const guardar = (evento) => {
    evento.preventDefault()
    const e = validar()
    setErrores(e)
    if (Object.keys(e).length) return

    const repeticion =
      f.tipo === 'diaria' ? { tipo: 'diaria' }
      : f.tipo === 'semanal' ? { tipo: 'semanal', dias: [...f.dias].sort() }
      : { tipo: 'unica', fecha: f.fecha }
    const datos = {
      desde: f.tipo === 'unica' ? f.fecha : f.desde,
      nombre: f.nombre.trim(),
      icono: f.icono,
      bloque: f.bloque,
      hora: f.hora,
      evidenciaEsperada: f.evidenciaEsperada.trim(),
      estrellas: f.estrellas,
      repeticion,
      apps: f.apps,
    }
    if (editando) editarActividad(actividad.id, datos)
    else agregarActividad(datos)
    alCerrar(editando ? 'editada' : 'agregada', datos)
  }

  const termino = busqueda.trim().toLowerCase()
  const plantillasVisibles = plantillas.filter(
    (p) => (categoria === 'todas' || p.bloque === categoria) && (!termino || p.nombre.toLowerCase().includes(termino)),
  )

  return (
    <div className="cortina" onClick={(e) => e.target === e.currentTarget && alCerrar()} role="dialog" aria-modal="true"
      aria-label={editando ? 'Editar actividad' : 'Nueva actividad'}>
      <div className="modal modal--ancho">
        <header className="modal__cabecera">
          {paso === 'formulario' && !editando && (
            <button className="boton-icono" onClick={() => setPaso('catalogo')} aria-label="Volver al catálogo">
              <ArrowLeft size={22} />
            </button>
          )}
          <h2>{editando ? 'Editar actividad' : paso === 'catalogo' ? 'Elige una actividad' : 'Nueva actividad'}</h2>
          <button className="boton-icono" onClick={() => alCerrar()} aria-label="Cerrar"><X size={22} /></button>
        </header>

        {/* ---------- Catálogo de 60 ---------- */}
        {paso === 'catalogo' && (
          <>
            <div className="buscador">
              <Search size={18} />
              <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar en el catálogo" />
            </div>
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

            <div className="catalogo">
              {plantillasVisibles.map((p) => {
                const Icono = iconos[p.icono]
                return (
                  <button key={p.nombre} className="plantilla" onClick={() => usarPlantilla(p)} style={{ '--color': bloques[p.bloque].color }}>
                    <span className="actividad__icono actividad__icono--chico"><Icono size={22} /></span>
                    <span className="plantilla__texto">
                      <strong>{p.nombre}</strong>
                      <small>{p.evidenciaEsperada}</small>
                    </span>
                    <span className="meta-item meta-item--estrellas"><Star size={14} /> {p.estrellas}</span>
                  </button>
                )
              })}
              {plantillasVisibles.length === 0 && <p className="vacio-chico">No hay actividades con ese nombre.</p>}
            </div>

            <button className="boton boton--fantasma boton--ancho" onClick={() => setPaso('formulario')}>
              <Plus size={20} /> Crear una actividad propia
            </button>
          </>
        )}

        {/* ---------- Formulario ---------- */}
        {paso === 'formulario' && (
          <form className="formulario" onSubmit={guardar} noValidate>
            <p className="pista">
              <Info size={20} />
              <span>
                {!cambiosManana
                  ? `Los cambios y las actividades nuevas aplican desde hoy (${fechaLarga(hoyISO())}).`
                  : empezada
                    ? `Los cambios aplican desde mañana (${fechaLarga(manana)}). Hoy y los días anteriores no cambian.`
                    : `Las actividades nuevas empiezan a partir de mañana (${fechaLarga(manana)}).`}
              </span>
            </p>

            <label className="campo">
              <span>Nombre</span>
              <input value={f.nombre} onChange={(e) => poner('nombre', e.target.value)} placeholder="Ej. Leer 10 minutos" maxLength={60} />
              {errores.nombre && <small className="error">{errores.nombre}</small>}
            </label>

            <fieldset className="campo">
              <legend>Ícono</legend>
              <div className="iconos-elegir">
                {iconosActividad.map((clave) => {
                  const Icono = iconos[clave]
                  return (
                    <button key={clave} type="button" className={'icono-opcion' + (f.icono === clave ? ' activo' : '')}
                      onClick={() => poner('icono', clave)} aria-pressed={f.icono === clave} aria-label={clave}>
                      <Icono size={20} />
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="campo-fila">
              <label className="campo">
                <span>Categoría</span>
                <select value={f.bloque} onChange={(e) => poner('bloque', e.target.value)}>
                  {Object.entries(bloques).map(([clave, b]) => <option key={clave} value={clave}>{b.nombre}</option>)}
                </select>
              </label>
              <label className="campo">
                <span>Hora</span>
                <input type="time" value={f.hora} onChange={(e) => poner('hora', e.target.value || '17:00')} />
              </label>
            </div>

            <label className="campo">
              <span>¿Qué debe verse en la foto?</span>
              <input value={f.evidenciaEsperada} onChange={(e) => poner('evidenciaEsperada', e.target.value)}
                placeholder="Ej. Tú con el libro abierto" maxLength={100} />
              {errores.evidenciaEsperada && <small className="error">{errores.evidenciaEsperada}</small>}
            </label>

            <fieldset className="campo">
              <legend>Estrellas que vale</legend>
              <div className="estrellas-elegir" role="radiogroup">
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={f.estrellas === n}
                    className={'estrella-opcion' + (f.estrellas === n ? ' activo' : '')} onClick={() => poner('estrellas', n)}>
                    {n === 0 ? 'Sin estrellas' : <><Star size={16} /> {n}</>}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="campo">
              <legend>Se repite</legend>
              <div className="segmentado" role="radiogroup">
                {tiposRepeticion.map(({ valor, texto, Icono }) => (
                  <button key={valor} type="button" role="radio" aria-checked={f.tipo === valor}
                    className={'segmentado__opcion' + (f.tipo === valor ? ' activo' : '')} onClick={() => poner('tipo', valor)}>
                    <Icono size={18} /> {texto}
                  </button>
                ))}
              </div>

              {f.tipo === 'semanal' && (
                <>
                  <div className="dias-elegir">
                    {INICIALES_DIA.map((inicial, i) => (
                      <button key={i} type="button" className={'dia-opcion' + (f.dias.includes(i) ? ' activo' : '')}
                        onClick={() => alternar('dias', i)} aria-pressed={f.dias.includes(i)} aria-label={NOMBRES_DIA_LARGO[i]}>
                        {inicial}
                      </button>
                    ))}
                  </div>
                  <div className="atajos">
                    <button type="button" onClick={() => poner('dias', [0, 1, 2, 3, 4])}>Entre semana</button>
                    <button type="button" onClick={() => poner('dias', [5, 6])}>Fin de semana</button>
                  </div>
                  {errores.dias && <small className="error">{errores.dias}</small>}
                </>
              )}

              {f.tipo === 'unica' && (
                <label className="campo campo--interno">
                  <span>Fecha</span>
                  <input type="date" min={manana} value={f.fecha} onChange={(e) => poner('fecha', e.target.value)} />
                  {errores.fecha && <small className="error">{errores.fecha}</small>}
                </label>
              )}
              {f.tipo !== 'unica' && !empezada && (
                <label className="campo campo--interno">
                  <span>Empieza el</span>
                  <input type="date" min={manana} value={f.desde} onChange={(e) => poner('desde', e.target.value)} />
                  {errores.desde && <small className="error">{errores.desde}</small>}
                </label>
              )}
            </fieldset>

            <fieldset className="campo">
              <legend>Apps que se desbloquean al aprobarla</legend>
              <div className="chips chips--elegir">
                {apps.map((app) => {
                  const activa = f.apps.includes(app.id)
                  return (
                    <button key={app.id} type="button" className={'chip chip--opcion' + (activa ? ' activo' : '')}
                      onClick={() => alternar('apps', app.id)} aria-pressed={activa}>
                      <IconoApp app={app} size={16} /> {app.nombre}
                    </button>
                  )
                })}
              </div>
              {errores.apps && <small className="error">{errores.apps}</small>}
            </fieldset>

            <button type="submit" className="boton">
              {editando ? <><Save size={20} /> Guardar cambios</> : <><Plus size={20} /> Agregar actividad</>}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
