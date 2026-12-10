// Utilidades de fechas. Las fechas se guardan como texto 'AAAA-MM-DD' en hora local.

export const NOMBRES_DIA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
export const INICIALES_DIA = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
export const NOMBRES_DIA_LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
export const NOMBRES_MES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

const dos = (n) => String(n).padStart(2, '0')

export const fechaISO = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`

export function deISO(texto) {
  const [a, m, d] = texto.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function sumarDias(texto, dias) {
  const d = deISO(texto)
  d.setDate(d.getDate() + dias)
  return fechaISO(d)
}

export const hoyISO = () => fechaISO(new Date())
export const mananaISO = () => sumarDias(hoyISO(), 1)

// lunes = 0 ... domingo = 6
export const indiceDia = (texto) => (deISO(texto).getDay() + 6) % 7

// '16:30' -> '4:30 pm'
export function formatoHora(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  const sufijo = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${dos(m)} ${sufijo}`
}

// Segundos que le quedan al niño, en palabras cortas: 1800 -> '30 min', 45 -> '1 min'
export const textoTiempo = (segundos) => `${Math.max(1, Math.ceil(segundos / 60))} min`

// '2026-12-03' -> 'jueves 3 de diciembre'
export function fechaLarga(texto) {
  const d = deISO(texto)
  return `${NOMBRES_DIA_LARGO[indiceDia(texto)]} ${d.getDate()} de ${NOMBRES_MES[d.getMonth()]}`
}

// ¿Una versión de actividad toca en esa fecha? (la fecha de inicio la resuelve versionEn)
export function tocaEnFecha(version, fecha) {
  if (!version) return false
  const { repeticion } = version
  if (repeticion.tipo === 'unica') return repeticion.fecha === fecha
  if (repeticion.tipo === 'diaria') return true
  return repeticion.dias.includes(indiceDia(fecha))
}

export function describirRepeticion(version, inicio = null) {
  const { repeticion } = version
  if (repeticion.tipo === 'unica') return `Solo el ${fechaLarga(repeticion.fecha)}`
  let texto
  if (repeticion.tipo === 'diaria') texto = 'Todos los días'
  else {
    const dias = [...repeticion.dias].sort()
    if (dias.join() === '0,1,2,3,4') texto = 'Entre semana'
    else if (dias.join() === '5,6') texto = 'Fines de semana'
    else if (dias.length === 7) texto = 'Todos los días'
    else texto = 'Cada ' + dias.map((i) => NOMBRES_DIA[i].toLowerCase()).join(', ')
  }
  return inicio && inicio > hoyISO() ? `${texto}, desde el ${fechaLarga(inicio)}` : texto
}

// Para el niño no usamos am/pm sino el momento del día:
// mañana de 12 am a 12 pm, tarde de 12 pm a 8 pm y noche de 8 pm a 12 am.
export function momentoDelDia(hhmm) {
  const h = Number(String(hhmm).split(':')[0])
  return h < 12 ? 'manana' : h < 20 ? 'tarde' : 'noche'
}
export const momentoActual = (fecha = new Date()) => momentoDelDia(`${fecha.getHours()}:00`)
