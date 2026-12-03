import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ChevronDown, Clock, Check, X, Inbox, Plus, Star, Eye, MessageCircle, Send } from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { bloques, iconos, etiquetasIA } from '../../data/catalogo'
import {
  NOMBRES_DIA, NOMBRES_MES, fechaISO, deISO, hoyISO, fechaLarga, formatoHora, describirRepeticion,
} from '../../utils/fechas'
import FotoEvidencia from '../../components/FotoEvidencia'
import { textoFuenteIA } from '../../utils/ia'

function estadoParaTutor(actividad, hoy) {
  if (actividad.estado === 'aprobada') return { texto: 'Aprobada', clase: 'aprobada' }
  if (actividad.estado === 'revision') return { texto: 'Por aprobar', clase: 'revision' }
  if (actividad.mensaje) return { texto: 'Otra foto pedida', clase: 'pendiente' }
  if (actividad.fecha > hoy) return { texto: 'Programada', clase: 'programada' }
  if (actividad.fecha === hoy) return { texto: 'Sin enviar', clase: 'pendiente' }
  return { texto: 'No realizada', clase: 'perdida' }
}

const horaDe = (iso) => new Date(iso).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })

// Celdas del mes, empezando en lunes (null = hueco antes del día 1)
function celdasDelMes(anio, mes) {
  const primero = new Date(anio, mes, 1)
  const hueco = (primero.getDay() + 6) % 7
  const diasEnMes = new Date(anio, mes + 1, 0).getDate()
  return [
    ...Array(hueco).fill(null),
    ...Array.from({ length: diasEnMes }, (_, i) => fechaISO(new Date(anio, mes, i + 1))),
  ]
}

const SUGERENCIAS = [
  'No se ve bien. Acércate un poco.',
  'Toma la foto con más luz.',
  'Todavía falta terminar.',
  'Muéstrame el resultado completo.',
]

// Foto, opinión de la IA y (si falta) los botones para decidir
function Evidencia({ actividad, alAprobar, alRechazar }) {
  const etiqueta = etiquetasIA[actividad.ia.estatus]
  const porAprobar = actividad.estado === 'revision'
  const [escribiendo, setEscribiendo] = useState(false)
  const [mensaje, setMensaje] = useState('')
  return (
    <div className="revision">
      <FotoEvidencia foto={actividad.foto} className="revision__foto" />
      <div className="revision__info">
        <p className="revision__esperada"><strong>Se pidió:</strong> {actividad.evidenciaEsperada}</p>
        <span className={`ia-etiqueta ia--${actividad.ia.estatus}`}>
          <etiqueta.Icono size={18} /> IA: {etiqueta.texto}{actividad.ia.confianza !== null && ` · ${actividad.ia.confianza}%`}
        </span>
        <p className="motivo">{actividad.ia.motivo}</p>
        <p className="fuente-ia">{textoFuenteIA(actividad.ia)}</p>
        <p className="revision__tiempos">
          {actividad.enviadaEn && <>Enviada a las {horaDe(actividad.enviadaEn)}</>}
          {actividad.revisadaEn && <> · Aprobada a las {horaDe(actividad.revisadaEn)}</>}
          {!porAprobar && <> · <Star size={14} className="estrella-inline" /> {actividad.estrellasGanadas} ganadas</>}
        </p>
        {porAprobar && escribiendo && (
          <div className="mensaje-tutor">
            <label className="campo">
              <span>Mensaje para el niño (corto y fácil)</span>
              <input
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Ej. Toma la foto con más luz."
                maxLength={80}
                autoFocus
              />
            </label>
            <div className="chips">
              {SUGERENCIAS.map((s) => (
                <button key={s} type="button" className="chip chip--opcion" onClick={() => setMensaje(s)}>{s}</button>
              ))}
            </div>
            <div className="acciones">
              <button className="boton boton--chico boton--fantasma" onClick={() => setEscribiendo(false)}>Cancelar</button>
              <button className="boton boton--chico" onClick={() => alRechazar(mensaje)}>
                <Send size={18} /> Pedir otra foto
              </button>
            </div>
          </div>
        )}
        {porAprobar && !escribiendo && (
          <div className="acciones">
            <button className="boton boton--chico boton--fantasma" onClick={() => setEscribiendo(true)}>
              <X size={18} /> Pedir otra foto
            </button>
            <button className="boton boton--chico" onClick={alAprobar}>
              <Check size={18} /> Aprobar{actividad.estrellas > 0 && ` (+${actividad.estrellas} ★)`}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function CalendarioTutor() {
  const { appsEn, actividadesDelDia, aprobar, rechazar } = useAster()
  const hoy = hoyISO()
  const [seleccionada, setSeleccionada] = useState(hoy)
  const [abiertas, setAbiertas] = useState([]) // evidencias aprobadas desplegadas
  const [mes, setMes] = useState(() => {
    const d = deISO(hoy)
    return { anio: d.getFullYear(), mes: d.getMonth() }
  })

  const cambiarMes = (delta) =>
    setMes(({ anio, mes: m }) => {
      const d = new Date(anio, m + delta, 1)
      return { anio: d.getFullYear(), mes: d.getMonth() }
    })

  const irAHoy = () => {
    const d = deISO(hoy)
    setMes({ anio: d.getFullYear(), mes: d.getMonth() })
    setSeleccionada(hoy)
  }

  const alternarEvidencia = (clave) =>
    setAbiertas((lista) => (lista.includes(clave) ? lista.filter((c) => c !== clave) : [...lista, clave]))

  const delDia = actividadesDelDia(seleccionada)
  const appsDelDia = appsEn(seleccionada)
  const porAprobarHoy = actividadesDelDia(hoy).filter((a) => a.estado === 'revision').length
  const porAprobarDia = delDia.filter((a) => a.estado === 'revision').length

  return (
    <div className="tutor-calendario">
      {/* ---------- Mes ---------- */}
      <section className="tarjeta mes">
        <header className="mes__cabecera">
          <button className="boton-icono" onClick={() => cambiarMes(-1)} aria-label="Mes anterior">
            <ChevronLeft size={22} />
          </button>
          <h2>{NOMBRES_MES[mes.mes]} {mes.anio}</h2>
          <button className="boton-icono" onClick={() => cambiarMes(1)} aria-label="Mes siguiente">
            <ChevronRight size={22} />
          </button>
        </header>

        <div className="mes__rejilla">
          {NOMBRES_DIA.map((n) => <span key={n} className="mes__dia-nombre">{n}</span>)}
          {celdasDelMes(mes.anio, mes.mes).map((fecha, i) => {
            if (!fecha) return <span key={`h${i}`} />
            const actividades = actividadesDelDia(fecha)
            const enRevision = actividades.filter((a) => a.estado === 'revision').length
            const clases = ['mes__celda']
            if (fecha === hoy) clases.push('mes__celda--hoy')
            if (fecha === seleccionada) clases.push('mes__celda--sel')
            if (fecha < hoy) clases.push('mes__celda--pasado')
            return (
              <button
                key={fecha}
                className={clases.join(' ')}
                onClick={() => setSeleccionada(fecha)}
                aria-label={`${fechaLarga(fecha)}: ${actividades.length} actividades${enRevision ? `, ${enRevision} por aprobar` : ''}`}
                aria-pressed={fecha === seleccionada}
              >
                <span className="mes__numero">{deISO(fecha).getDate()}</span>
                {enRevision > 0 && <span className="mes__insignia">{enRevision}</span>}
                <span className="mes__puntos">
                  {actividades.slice(0, 4).map((a) => (
                    <span key={a.id} className="mes__punto" style={{ background: bloques[a.bloque].color }} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mes__pie">
          <button className="boton boton--fantasma boton--chico" onClick={irAHoy}>Ir a hoy</button>
          <span className="mes__leyenda"><span className="mes__marca" /> Días con fotos por aprobar</span>
        </div>
      </section>

      {/* ---------- Día seleccionado ---------- */}
      <section className="dia-detalle">
        {porAprobarHoy > 0 && seleccionada !== hoy && (
          <button className="aviso" onClick={irAHoy}>
            <Inbox size={20} /> Hoy tienes {porAprobarHoy} {porAprobarHoy === 1 ? 'actividad' : 'actividades'} por aprobar
          </button>
        )}

        <header className="dia-detalle__cabecera">
          <div>
            <small>{seleccionada === hoy ? 'Hoy' : seleccionada < hoy ? 'Día pasado' : 'Próximamente'}</small>
            <h1>{fechaLarga(seleccionada)}</h1>
          </div>
          {porAprobarDia > 0 && <span className="estado estado--revision">{porAprobarDia} por aprobar</span>}
        </header>

        {delDia.length === 0 && (
          <div className="tarjeta vacio-chico">
            <p>No hay actividades agendadas este día.</p>
            <Link to="/tutor/actividades" className="boton boton--chico"><Plus size={18} /> Agregar actividad</Link>
          </div>
        )}

        <div className="lista">
          {delDia.map((a) => {
            const Icono = iconos[a.icono]
            const estado = estadoParaTutor(a, hoy)
            const afectadas = appsDelDia.filter((app) => a.apps.includes(app.id))
            const clave = `${a.id}|${a.fecha}`
            const verEvidencia = a.ia && (a.estado === 'revision' || abiertas.includes(clave))
            return (
              <article
                key={a.id}
                className={'tarjeta actividad-tutor' + (a.estado === 'revision' ? ' actividad-tutor--revision' : '')}
                style={{ '--color': bloques[a.bloque].color }}
              >
                <div className="actividad-tutor__fila">
                  <div className="actividad__icono actividad__icono--chico"><Icono size={24} /></div>
                  <div className="actividad__info">
                    <h3>{a.nombre}</h3>
                    <div className="actividad__meta">
                      <span className="meta-item"><Clock size={15} /> {formatoHora(a.hora)}</span>
                      <span className="meta-item"><span className="punto" /> {bloques[a.bloque].nombre}</span>
                      <span className="meta-item meta-item--estrellas"><Star size={15} /> {a.estrellas}</span>
                      <span className="meta-item">{describirRepeticion(a)}</span>
                    </div>
                    {afectadas.length > 0 && (
                      <div className="chips">
                        {afectadas.map((app) => <span key={app.id} className="chip">{app.nombre}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="actividad-tutor__lado">
                    <span className={`estado estado--${estado.clase}`}>{estado.texto}</span>
                    {a.estado === 'aprobada' && a.ia && (
                      <button className="enlace" onClick={() => alternarEvidencia(clave)} aria-expanded={verEvidencia}>
                        <Eye size={16} /> {verEvidencia ? 'Ocultar' : 'Ver evidencia'}
                        <ChevronDown size={16} className={verEvidencia ? 'girado' : ''} />
                      </button>
                    )}
                  </div>
                </div>

                {a.estado === 'pendiente' && a.mensaje && (
                  <p className="mensaje-enviado"><MessageCircle size={16} /> Tu mensaje: “{a.mensaje}”</p>
                )}

                {verEvidencia && (
                  <Evidencia
                    actividad={a}
                    alAprobar={() => aprobar(a.id, a.fecha)}
                    alRechazar={(mensaje) => rechazar(a.id, a.fecha, mensaje)}
                  />
                )}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
