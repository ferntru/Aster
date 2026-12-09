// Reglas de desbloqueo de un día. Las usan la página (progreso del niño) y el servidor
// (lo que el teléfono debe bloquear), así las dos siempre dicen lo mismo.
import { tocaEnFecha } from './fechas.js'
import { versionEn } from './versiones.js'

// estado = { apps, actividades, registros, uso, canjes } tal como lo regresa el servidor
// Regresa por app: { id, paquete, minutos, extra (minutos canjeados con estrellas ese día), requeridas, hechas, libre,
//                    usados (segundos), restantes (segundos o null), bloqueada, motivo }
//  - Sin actividades ese día: libre y sin límite de tiempo.
//  - Con actividades: bloqueada hasta que todas estén aprobadas; luego tiene sus minutos del día
//    más los minutos extra que el niño haya canjeado con sus estrellas.
export function reglasDelDia(estado, fecha) {
  const delDia = estado.actividades
    .map((a) => ({ id: a.id, v: versionEn(a, fecha) }))
    .filter(({ v }) => tocaEnFecha(v, fecha))
    .map(({ id, v }) => ({ id, apps: v.apps, estado: estado.registros[`${id}|${fecha}`]?.estado ?? 'pendiente' }))

  return estado.apps
    .map((app) => ({ app, v: versionEn(app, fecha) }))
    .filter(({ v }) => v)
    .map(({ app, v }) => {
      const requeridas = delDia.filter((a) => a.apps.includes(app.id))
      const hechas = requeridas.filter((a) => a.estado === 'aprobada').length
      const libre = hechas === requeridas.length
      const usados = estado.uso?.[`${fecha}|${app.paquete}`] ?? 0
      const extra = (estado.canjes ?? [])
        .filter((c) => c.fecha === fecha && c.paquete === app.paquete)
        .reduce((suma, c) => suma + c.minutos, 0)
      const conLimite = requeridas.length > 0
      const restantes = conLimite ? Math.max(0, (v.minutos + extra) * 60 - usados) : null
      const motivo = !libre ? 'retos' : conLimite && restantes === 0 ? 'tiempo' : null
      return {
        id: app.id, paquete: app.paquete, minutos: v.minutos, extra,
        requeridas: requeridas.map((a) => a.id), hechas, libre, usados, restantes,
        bloqueada: motivo !== null, motivo,
      }
    })
}