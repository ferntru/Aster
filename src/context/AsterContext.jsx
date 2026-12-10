import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { KeyRound, ServerCrash } from 'lucide-react'
import { infoApp as infoAppSimulada } from '../data/dispositivo'
import { hoyISO, mananaISO, tocaEnFecha } from '../utils/fechas'
import { versionEn, conCambios, yaEmpezo } from '../utils/versiones'
import { api, escucharCambios } from '../api'
import { reglasDelDia } from '../utils/reglas'
import {
  configRecompensas, estrellasGanadas, saldoEstrellas, minutosCanjeadosEn, rachaDe, insignias as calcularInsignias,
} from '../utils/recompensas'

// Los datos viven en el servidor (SQLite). Cada pestaña los pide al abrir y se vuelve a
// actualizar cuando el servidor avisa que algo cambió, así niño y tutor ven lo mismo.

const claveRegistro = (id, fecha) => `${id}|${fecha}`
// Los ids nunca se reutilizan, para que un registro viejo no apunte a otra actividad o app
const siguienteId = (lista) => Math.max(Date.now(), ...lista.map((x) => x.id + 1))

const AsterContext = createContext(null)

export function AsterProvider({ children }) {
  const [estado, setEstado] = useState(null)
  const [sinServidor, setSinServidor] = useState(false)
  const [pideClave, setPideClave] = useState(false) // el servidor en internet pide clave de acceso
  const [clave, setClave] = useState('')
  const [errorClave, setErrorClave] = useState(null)

  const recargar = useCallback(async () => {
    try {
      setEstado(await api.estado())
      setSinServidor(false)
      setPideClave(false)
    } catch (error) {
      if (error.codigo === 'sin-acceso') setPideClave(true)
      else setSinServidor(true)
    }
  }, [])

  const entrar = async (evento) => {
    evento.preventDefault()
    setErrorClave(null)
    try {
      await api.entrar(clave)
      window.location.reload() // vuelve a abrir todo (también los avisos en vivo) ya con acceso
    } catch (error) {
      setErrorClave(error.codigo === 'clave-incorrecta' ? 'Esa clave no es correcta.' : 'No se pudo conectar. Intenta otra vez.')
    }
  }

  useEffect(() => {
    // Primera carga y luego cada vez que el servidor avise de un cambio
    const cancelar = escucharCambios(recargar)
    Promise.resolve().then(recargar)
    return cancelar
  }, [recargar])

  // Cambia la vista al momento y guarda en el servidor; si falla, se recarga lo real
  const guardar = (nuevoEstado, peticion) => {
    setEstado(nuevoEstado)
    peticion.catch(() => {
      setSinServidor(true)
      recargar()
    })
  }

  if (!estado) {
    return (
      <div className="cargando">
        {pideClave ? (
          <form className="acceso" onSubmit={entrar}>
            <KeyRound size={48} />
            <h1>Clave de Aster</h1>
            <p>Escribe la clave que te dio el tutor. Solo se pide una vez en este teléfono.</p>
            <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoFocus
              aria-label="Clave de acceso" autoComplete="current-password" />
            {errorClave && <small className="error">{errorClave}</small>}
            <button className="boton" type="submit" disabled={!clave.trim()}>Entrar</button>
          </form>
        ) : sinServidor ? (
          <>
            <ServerCrash size={48} />
            <h1>No hay conexión con el servidor de Aster</h1>
            <p>Revisa tu conexión a internet e intenta otra vez.</p>
            <button className="boton" onClick={recargar}>Reintentar</button>
          </>
        ) : (
          <>
            <div className="giro" />
            <p>Cargando…</p>
          </>
        )}
      </div>
    )
  }

  // ----- Lecturas -----

  // Apps reales del teléfono del niño (las manda la app de Android); vacío si aún no se conecta
  const appsDispositivo = estado.dispositivo?.apps ?? []
  // Nombre, tipo e ícono de una app: primero lo que reportó el teléfono, si no la lista de ejemplo
  const infoApp = (paquete) => {
    const real = appsDispositivo.find((a) => a.paquete === paquete)
    const simulada = infoAppSimulada(paquete)
    return real ? { ...simulada, ...real, icono: simulada.icono } : simulada
  }

  // Apps que Aster controla en una fecha, con su nombre e ícono del dispositivo
  const appsEn = (fecha) =>
    estado.apps
      .map((app) => ({ app, v: versionEn(app, fecha) }))
      .filter(({ v }) => v)
      .map(({ app, v }) => ({ ...infoApp(app.paquete), id: app.id, minutos: v.minutos }))

  // Actividades de un día (con la versión que aplicaba ese día) y su estado, ordenadas por hora
  const actividadesDelDia = (fecha) =>
    estado.actividades
      .map((a) => ({ a, v: versionEn(a, fecha) }))
      .filter(({ v }) => tocaEnFecha(v, fecha))
      .sort((x, y) => x.v.hora.localeCompare(y.v.hora))
      .map(({ a, v }) => {
        const r = estado.registros[claveRegistro(a.id, fecha)]
        return {
          ...v,
          id: a.id,
          fecha,
          estado: r?.estado ?? 'pendiente',
          ia: r?.ia ?? null,
          foto: r?.foto ?? null,
          enviadaEn: r?.enviadaEn ?? null,
          revisadaEn: r?.revisadaEn ?? null,
          estrellasGanadas: r?.estrellas ?? 0,
          mensaje: r?.mensaje ?? null,
        }
      })

  // Progreso de cada app en un día: se desbloquea cuando todas sus actividades del día están aprobadas
  // y entonces tiene sus minutos del día, más los extra que se canjearon con estrellas
  // (las reglas son las mismas que usa el teléfono)
  const progresoApps = (fecha) => {
    const delDia = actividadesDelDia(fecha)
    const reglas = reglasDelDia(estado, fecha)
    return appsEn(fecha).map((app) => {
      const regla = reglas.find((r) => r.id === app.id)
      const requeridas = delDia.filter((a) => a.apps.includes(app.id))
      return { ...regla, app, requeridas }
    })
  }

  // ----- Escrituras -----

  const cambiarRegistro = (id, fecha, cambios) => {
    const clave = claveRegistro(id, fecha)
    const registro = { estado: 'pendiente', estrellas: 0, ...estado.registros[clave], ...cambios }
    guardar(
      { ...estado, registros: { ...estado.registros, [clave]: registro } },
      api.guardarRegistro(id, fecha, registro),
    )
  }

  // Interruptor del tutor: los cambios aplican desde mañana (true) o desde hoy (false)
  const cambiosManana = estado.cambiosManana ?? true
  const inicioCambios = cambiosManana ? mananaISO() : hoyISO()

  const guardarEntidad = (campo, entidad) => {
    const existe = estado[campo].some((x) => x.id === entidad.id)
    const lista = existe ? estado[campo].map((x) => (x.id === entidad.id ? entidad : x)) : [...estado[campo], entidad]
    const peticion = campo === 'apps' ? api.guardarApp(entidad) : api.guardarActividad(entidad)
    guardar({ ...estado, [campo]: lista }, peticion)
  }

  // Quita una entidad: si no ha empezado se borra; si ya empezó, deja de aplicar desde mañana (o desde hoy)
  const quitar = (campo, id) => {
    const entidad = estado[campo].find((x) => x.id === id)
    if (yaEmpezo(entidad)) return guardarEntidad(campo, conCambios(entidad, { eliminada: true }, cambiosManana))
    const peticion = campo === 'apps' ? api.borrarApp(id) : api.borrarActividad(id)
    guardar({ ...estado, [campo]: estado[campo].filter((x) => x.id !== id) }, peticion)
  }

  const valor = {
    apps: estado.apps,
    actividades: estado.actividades,
    appsEn,
    actividadesDelDia,
    progresoApps,
    sinServidor,
    infoApp,
    appsDispositivo,
    dispositivoActualizado: estado.dispositivo?.actualizado ?? null,

    // ----- Recompensas -----
    // estrellas = saldo que el niño puede gastar (ganadas menos canjeadas)
    estrellas: saldoEstrellas(estado),
    estrellasGanadas: estrellasGanadas(estado),
    recompensas: configRecompensas(estado), // { activa, estrellas, minutos, topeMinutos }
    canjes: estado.canjes ?? [],
    minutosExtraHoy: minutosCanjeadosEn(estado, hoyISO()),
    racha: rachaDe(estado), // { actual, mejor }
    insignias: calcularInsignias(estado),
    // El servidor valida todo; si no deja, la promesa falla con error.codigo
    canjear: (paquete) => api.canjear(paquete).then(recargar),
    guardarRecompensas: (config) => api.guardarRecompensas(config).then(recargar),

    // ----- Evidencias -----
    enviarEvidencia: (id, fecha, { ia, foto }) =>
      cambiarRegistro(id, fecha, { estado: 'revision', ia, foto, enviadaEn: new Date().toISOString(), revisadaEn: null, mensaje: null }),
    aprobar: (id, fecha) => {
      const actividad = estado.actividades.find((a) => a.id === id)
      const estrellas = versionEn(actividad, fecha)?.estrellas ?? 0
      cambiarRegistro(id, fecha, { estado: 'aprobada', estrellas, revisadaEn: new Date().toISOString() })
    },
    // Pedir otra foto, con un mensaje opcional para el niño
    rechazar: (id, fecha, mensaje = '') =>
      cambiarRegistro(id, fecha, {
        estado: 'pendiente', ia: null, foto: null, enviadaEn: null, estrellas: 0,
        revisadaEn: new Date().toISOString(), mensaje: mensaje.trim() || 'Toma otra foto, por favor.',
      }),

    // ----- Actividades (los cambios aplican desde inicioCambios: mañana u hoy) -----
    agregarActividad: (datos) =>
      guardarEntidad('actividades', { id: siguienteId(estado.actividades), versiones: [datos] }),
    editarActividad: (id, cambios) =>
      guardarEntidad('actividades', conCambios(estado.actividades.find((a) => a.id === id), cambios, cambiosManana)),
    quitarActividad: (id) => quitar('actividades', id),

    // ----- Apps (los cambios aplican desde inicioCambios: mañana u hoy) -----
    agregarApp: (paquete, minutos) => {
      const existente = estado.apps.find((a) => a.paquete === paquete)
      guardarEntidad('apps', existente
        ? conCambios(existente, { minutos, eliminada: false }, cambiosManana)
        : { id: siguienteId(estado.apps), paquete, versiones: [{ desde: inicioCambios, minutos }] })
    },
    editarApp: (id, minutos) => guardarEntidad('apps', conCambios(estado.apps.find((a) => a.id === id), { minutos }, cambiosManana)),
    quitarApp: (id) => quitar('apps', id),

    reiniciar: () => api.reiniciar().then(recargar),

    // ----- Interruptor: ¿lo nuevo y los cambios esperan a mañana? -----
    cambiosManana,
    inicioCambios,
    guardarCambiosManana: (activo) => api.guardarCambiosManana(activo).then(recargar),
  }

  return (
    <AsterContext.Provider value={valor}>
      {sinServidor && <p className="banda-error">Se perdió la conexión con el servidor. Los cambios podrían no guardarse.</p>}
      {children}
    </AsterContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAster() {
  return useContext(AsterContext)
}