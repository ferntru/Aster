// Busca pictogramas de ARASAAC (https://arasaac.org), el banco de pictogramas que se usa en
// comunicación aumentativa con niños con discapacidad. Licencia CC BY-NC-SA, autor Sergio Palao.
// Regresa el id del pictograma o null si no se encontró (entonces la página usa el emoji).
const API = 'https://api.arasaac.org/v1/pictograms/es'
const memoria = new Map() // palabra -> id | null

async function buscar(tipo, palabra) {
  const respuesta = await fetch(`${API}/${tipo}/${encodeURIComponent(palabra)}`, { signal: AbortSignal.timeout(4000) })
  if (!respuesta.ok) return null
  const lista = await respuesta.json()
  return Array.isArray(lista) && lista[0]?._id ? lista[0]._id : null
}

export async function pictogramaDe(palabra) {
  const clave = String(palabra || '').trim().toLowerCase()
  if (!clave) return null
  if (memoria.has(clave)) return memoria.get(clave)
  let id
  try {
    id = (await buscar('bestsearch', clave)) ?? (await buscar('search', clave))
  } catch {
    return null // sin internet o ARASAAC caído: no se guarda en memoria para reintentar después
  }
  memoria.set(clave, id)
  return id
}
