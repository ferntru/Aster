// Lógica de recompensas: saldo de estrellas, racha e insignias.
//
// estado = { apps, actividades, registros, canjes, recompensas } tal como lo regresa el servidor.
//
// Qué cuenta para qué:
//  - Estrellas: solo las actividades que dan estrellas. Se gastan al canjear tiempo extra.
//  - Racha, insignias y día perfecto: cuenta TODA actividad aprobada, tenga o no estrellas.
//    Además no dependen del saldo: gastar estrellas nunca quita una insignia ni la racha.
import { hoyISO, sumarDias, indiceDia, tocaEnFecha } from './fechas.js'
import { versionEn, ultimaVersion } from './versiones.js'

// ---------- Ajustes del tutor ----------
// "estrellas" estrellas compran "minutos" minutos extra; "topeMinutos" es el máximo extra por día
// (sumando todas las apps). Con estos valores: 5 estrellas = 5 minutos y hasta 15 minutos al día.
export const RECOMPENSAS_INICIALES = { activa: true, estrellas: 5, minutos: 5, topeMinutos: 15 }

export const configRecompensas = (estado) => ({ ...RECOMPENSAS_INICIALES, ...estado.recompensas })

// ---------- Saldo de estrellas ----------
export const estrellasGanadas = (estado) =>
  Object.values(estado.registros)
    .filter((r) => r.estado === 'aprobada')
    .reduce((suma, r) => suma + (r.estrellas ?? 0), 0)

export const estrellasGastadas = (estado) => (estado.canjes ?? []).reduce((suma, c) => suma + c.estrellas, 0)

export const saldoEstrellas = (estado) => estrellasGanadas(estado) - estrellasGastadas(estado)

// Minutos extra que ya se canjearon en un día (todas las apps juntas)
export const minutosCanjeadosEn = (estado, fecha) =>
  (estado.canjes ?? []).filter((c) => c.fecha === fecha).reduce((suma, c) => suma + c.minutos, 0)

// ---------- Racha ----------
const lunesDe = (fecha) => sumarDias(fecha, -indiceDia(fecha))
const fechaDeClave = (clave) => clave.split('|')[1]

// Fechas en las que hubo al menos un reto aprobado
const diasConAprobadas = (estado) =>
  new Set(Object.entries(estado.registros).filter(([, r]) => r.estado === 'aprobada').map(([clave]) => fechaDeClave(clave)))

/*
  Racha = días seguidos con al menos un reto aprobado.
  - Un día en que no había retos agendados no cuenta ni rompe la racha.
  - Hoy nunca rompe la racha: todavía puede cumplir.
  - Hay un día de descanso por semana (lunes a domingo): un día sin retos aprobados se perdona
    una vez por semana, siempre que el día anterior no haya sido también perdonado.
  Regresa { actual, mejor }.
*/
export function rachaDe(estado, hoy = hoyISO()) {
  const conRetos = diasConAprobadas(estado)
  if (conRetos.size === 0) return { actual: 0, mejor: 0 }
  const hayRetos = (fecha) => estado.actividades.some((a) => tocaEnFecha(versionEn(a, fecha), fecha))

  let actual = 0
  let mejor = 0
  let ultimoPerdonado = null
  const semanasPerdonadas = new Set()
  for (let d = [...conRetos].sort()[0]; d <= hoy; d = sumarDias(d, 1)) {
    if (conRetos.has(d)) {
      actual += 1
      mejor = Math.max(mejor, actual)
    } else if (d !== hoy && hayRetos(d)) {
      const semana = lunesDe(d)
      if (actual > 0 && !semanasPerdonadas.has(semana) && ultimoPerdonado !== sumarDias(d, -1)) {
        semanasPerdonadas.add(semana)
        ultimoPerdonado = d
      } else {
        actual = 0
      }
    }
  }
  return { actual, mejor }
}

// ---------- Insignias ----------
// Mismos bloques que data/catalogo.js (aquí no se importa para no depender de React)
const BLOQUES = ['escuela', 'hogar', 'deporte', 'creatividad', 'ciencia', 'bienestar']
export const NIVELES_BLOQUE = [
  { nivel: 'bronce', meta: 5 },
  { nivel: 'plata', meta: 15 },
  { nivel: 'oro', meta: 30 },
]
export const METAS_RACHA = [3, 7]
export const METAS_DIA_PERFECTO = [1, 5]

// Retos aprobados por bloque, con el bloque que tenía la actividad ese día
function aprobadasPorBloque(estado) {
  const cuenta = {}
  for (const [clave, r] of Object.entries(estado.registros)) {
    if (r.estado !== 'aprobada') continue
    const actividad = estado.actividades.find((a) => a.id === Number(clave.split('|')[0]))
    if (!actividad) continue
    const v = versionEn(actividad, fechaDeClave(clave)) ?? ultimaVersion(actividad)
    cuenta[v.bloque] = (cuenta[v.bloque] ?? 0) + 1
  }
  return cuenta
}

// Días en los que se aprobaron TODOS los retos agendados (y había al menos uno)
function diasPerfectos(estado, hoy) {
  const fechas = new Set(Object.keys(estado.registros).map(fechaDeClave))
  let total = 0
  for (const fecha of fechas) {
    if (fecha > hoy) continue
    const retos = estado.actividades.filter((a) => tocaEnFecha(versionEn(a, fecha), fecha))
    if (retos.length > 0 && retos.every((a) => estado.registros[`${a.id}|${fecha}`]?.estado === 'aprobada')) total += 1
  }
  return total
}

// Regresa [{ id, tipo: 'bloque' | 'racha' | 'perfecto', bloque?, nivel?, meta, progreso, ganada }]

export function insignias(estado, hoy = hoyISO()) {
  const porBloque = aprobadasPorBloque(estado)
  const { mejor } = rachaDe(estado, hoy)
  const perfectos = diasPerfectos(estado, hoy)
  const lista = []

  for (const bloque of BLOQUES) {
    for (const { nivel, meta } of NIVELES_BLOQUE) {
      const hechos = porBloque[bloque] ?? 0
      lista.push({ id: `bloque-${bloque}-${nivel}`, tipo: 'bloque', bloque, nivel, meta, progreso: Math.min(hechos, meta), ganada: hechos >= meta })
    }
  }
  for (const meta of METAS_RACHA) {
    lista.push({ id: `racha-${meta}`, tipo: 'racha', meta, progreso: Math.min(mejor, meta), ganada: mejor >= meta })
  }
  for (const meta of METAS_DIA_PERFECTO) {
    lista.push({ id: `perfecto-${meta}`, tipo: 'perfecto', meta, progreso: Math.min(perfectos, meta), ganada: perfectos >= meta })
  }
  return lista
}