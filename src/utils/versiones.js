import { hoyISO, mananaISO } from './fechas.js'

// Versión que aplica en una fecha: la última cuya fecha "desde" ya llegó
export function versionEn(entidad, fecha) {
  let elegida = null
  for (const v of entidad.versiones) {
    if (v.desde === null || v.desde <= fecha) {
      if (!elegida || (elegida.desde ?? '') <= (v.desde ?? '')) elegida = v
    }
  }
  return elegida && !elegida.eliminada ? elegida : null
}

// La versión más nueva (la que verá el tutor al editar)
export const ultimaVersion = (entidad) => entidad.versiones[entidad.versiones.length - 1]

// ¿Ya empezó a aplicar (hoy o antes)?
export const yaEmpezo = (entidad) => entidad.versiones.some((v) => v.desde === null || v.desde <= hoyISO())

// Fecha desde la que aplica la versión más nueva, si es futura
export function cambioPendiente(entidad) {
  const ultima = ultimaVersion(entidad)
  return yaEmpezo(entidad) && ultima.desde && ultima.desde > hoyISO() ? ultima.desde : null
}

/*
  Aplica cambios sin tocar el pasado ni el día de hoy:
  - Si todavía no empieza, se reemplaza por completo (puede cambiar su fecha de inicio).
  - Si ya empezó, se agrega una versión nueva que aplica desde mañana
    (sustituyendo cualquier cambio futuro anterior).
*/
export function conCambios(entidad, cambios) {
  const ultima = ultimaVersion(entidad)
  if (!yaEmpezo(entidad)) {
    return { ...entidad, versiones: [{ ...ultima, ...cambios }] }
  }
  const hoy = hoyISO()
  const pasadas = entidad.versiones.filter((v) => v.desde === null || v.desde <= hoy)
  return { ...entidad, versiones: [...pasadas, { ...ultima, ...cambios, desde: mananaISO() }] }
}
