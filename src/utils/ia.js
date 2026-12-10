// Cuando Gemini no puede revisar la foto (sin clave, sin internet, sin foto real o se acabó
// el límite gratuito) NO inventamos un veredicto: la foto pasa directo a revisión del adulto.
export function sinRevision(aviso) {
  return {
    estatus: 'sin_revision',
    confianza: null,
    motivo: 'No se pudo revisar la foto automáticamente. Mamá o papá la revisarán.',
    fuente: 'ninguna',
    aviso,
  }
}

const avisos = {
  'sin-clave': 'falta configurar la clave de Gemini en el servidor',
  limite: 'se acabó el límite gratuito de Gemini por hoy',
  clave: 'la clave de Gemini no es válida',
  modelo: 'el modelo de Gemini configurado no existe',
  tiempo: 'Gemini tardó demasiado en responder',
  'gemini-caido': 'Gemini no está disponible en este momento',
  'sin-foto': 'no hay foto',
  'sin-servidor': 'no hay conexión con el servidor',
  error: 'Gemini no respondió',
}

// Texto que explica quién hizo la revisión
export function textoFuenteIA(ia) {
  if (ia?.fuente === 'gemini') return 'Revisado con Gemini'
  const aviso = avisos[ia?.aviso]
  return aviso ? `Sin revisión automática: ${aviso}` : 'Sin revisión automática'
}

// Confianza mínima para no mostrarle ayuda al niño
export const CONFIANZA_MINIMA = 70

// ¿La foto no alcanzó? (no se ve el reto, no se ve claro, o la IA tiene poca confianza)
export const necesitaAyuda = (ia) =>
  Boolean(ia) && ia.fuente === 'gemini' && (ia.estatus !== 'probable' || (ia.confianza ?? 0) < CONFIANZA_MINIMA)

// Imagen de un pictograma de ARASAAC (pictogramas para comunicación aumentativa, licencia CC BY-NC-SA)
export const urlPictograma = (id) => `https://static.arasaac.org/pictograms/${id}/${id}_300.png`
