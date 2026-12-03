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
  'sin-foto': 'es una foto de ejemplo',
  'sin-servidor': 'no hay conexión con el servidor',
  error: 'Gemini no respondió',
}

// Texto que explica quién hizo la revisión
export function textoFuenteIA(ia) {
  if (ia?.fuente === 'gemini') return 'Revisado con Gemini'
  const aviso = avisos[ia?.aviso]
  return aviso ? `Sin revisión automática: ${aviso}` : 'Sin revisión automática'
}
