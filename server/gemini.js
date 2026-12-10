
import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

const URL_API = 'https://generativelanguage.googleapis.com/v1beta/models'
const ARCHIVO_ENV = new URL('../.env', import.meta.url)

// Se lee el .env en cada petición: si cambias la clave no hace falta reiniciar el servidor
function config() {
  const env = existsSync(ARCHIVO_ENV) ? parseEnv(readFileSync(ARCHIVO_ENV, 'utf8')) : {}
  return {
    clave: (env.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY ?? '').trim(),
    modelo: (env.GEMINI_MODEL ?? process.env.GEMINI_MODEL ?? '').trim() || 'gemini-flash-lite-latest',
  }
}

export const geminiConfigurado = () => Boolean(config().clave)
export const modeloGemini = () => config().modelo

// Formato de respuesta que le pedimos al modelo
const esquema = {
  type: 'OBJECT',
  properties: {
    estatus: { type: 'STRING', enum: ['probable', 'dudosa', 'no_cumplida'] },
    confianza: { type: 'INTEGER', description: 'De 0 a 100' },
    motivo: { type: 'STRING', description: 'Una frase muy corta (máximo 7 palabras) con palabras de todos los días, para un niño de 7 años' },
    pasos: {
      type: 'ARRAY',
      description: 'De 3 a 4 pasos para hacer el reto, en orden',
      maxItems: 4,
      items: {
        type: 'OBJECT',
        properties: {
          texto: { type: 'STRING', description: 'Máximo 5 palabras, empieza con un verbo, hablándole de tú' },
          pictograma: { type: 'STRING', description: 'Palabra o frase muy corta para buscar un pictograma ARASAAC' },
          emoji: { type: 'STRING', description: 'Un solo emoji que represente el paso' },
        },
        required: ['texto', 'pictograma', 'emoji'],
      },
    },
  },
  required: ['estatus', 'confianza', 'motivo', 'pasos'],
}

function instrucciones(nombre, evidenciaEsperada) {
  return [
    'Eres el asistente de Aster, una app que ayuda a niños (incluidos niños con discapacidad) a cumplir sus actividades diarias.',
    'Un niño mandó una foto como evidencia de una actividad. Tu respuesta es solo una primera opinión: un adulto toma la decisión final.',
    `Actividad: "${nombre}".`,
    `En la foto debería verse: "${evidenciaEsperada}".`,
    'Decide si la foto muestra razonablemente esa evidencia:',
    '- "probable": se ve claramente lo que se pidió.',
    '- "dudosa": se ve algo relacionado pero no es claro (foto borrosa, oscura, incompleta).',
    '- "no_cumplida": la foto no tiene relación con lo que se pidió.',
    'Sé flexible con fotos tomadas por niños (encuadres raros, poca luz). No describas a la persona ni su físico.',
    'Escribe "motivo" en español de México para un niño de 7 años que apenas está aprendiendo a leer:',
    '- Una sola frase de máximo 7 palabras, con palabras de todos los días y hablándole de "tú".',
    '- No uses palabras difíciles como evidencia, actividad, fotografía, imagen, encuadre, nitidez o iluminación. Di "foto", "reto" y "luz".',
    '- Si es "probable": felicítalo con cariño.',
    '- Si es "dudosa": dile qué hacer para mejorar la foto, con una instrucción corta (por ejemplo, acercarse o poner más luz).',
    '- Si es "no_cumplida": dile con cariño que todavía no se ve el reto y que lo intente otra vez. Nunca lo regañes ni uses palabras negativas fuertes.',
    'Escribe "pasos": de 3 a 4 pasos, en orden, que le enseñen al niño cómo hacer este reto para que la foto salga bien.',
    '- Cada paso: máximo 5 palabras, en español de México, empieza con un verbo y le habla de "tú" (por ejemplo "Estira la cobija", "Pon la almohada").',
    '- Solo palabras de todos los días que un niño pequeño entiende. Nada de palabras difíciles.',
    '- Si el problema fue la foto (oscura, lejos, borrosa), el último paso dice cómo tomarla (por ejemplo "Toma la foto con luz").',
    '- "pictograma": UNA sola palabra para buscar el dibujo en ARASAAC: el objeto principal del paso (cuaderno, lápiz, almohada,',
    '  cepillo de dientes, foto) o una acción muy común (comer, dormir). Nunca frases. Si la palabra sola se puede confundir,',
    '  usa el nombre completo del objeto ("pasta de dientes", no "pasta"). Solo en este campo usa el',
    '  vocabulario de España si es distinto (manta en lugar de cobija, gafas en lugar de lentes); el texto del paso sigue en español de México.',
    '  Ejemplos: "almohada", "hacer la cama", "luz", "foto".',
    '- "emoji": un solo emoji que se parezca al paso.',
  ].join('\n')
}

export async function validarConGemini({ foto, nombre, evidenciaEsperada }) {
  const [cabecera, datos] = foto.split(',')
  const tipo = cabecera.match(/data:(.*?);/)?.[1] ?? 'image/jpeg'

  const { clave, modelo } = config()
  const respuesta = await fetch(`${URL_API}/${modelo}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { text: instrucciones(nombre, evidenciaEsperada) },
          { inline_data: { mime_type: tipo, data: datos } },
        ],
      }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: esquema, temperature: 0.2 },
    }),
    signal: AbortSignal.timeout(30000),
  })

  if (!respuesta.ok) {
    const detalle = await respuesta.text()
    const error = new Error(`Gemini respondió ${respuesta.status}`)
    error.estado = respuesta.status
    error.detalle = detalle.slice(0, 500)
    throw error
  }

  const cuerpo = await respuesta.json()
  // Se ignoran las partes de "pensamiento" del modelo; solo interesa el texto de la respuesta
  const texto = cuerpo.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? '').join('') ?? ''
  let resultado
  try {
    resultado = JSON.parse(texto)
  } catch {
    const error = new Error('Gemini no devolvió JSON válido')
    error.detalle = texto.slice(0, 300) || JSON.stringify(cuerpo).slice(0, 300)
    throw error
  }
  return {
    estatus: ['probable', 'dudosa', 'no_cumplida'].includes(resultado.estatus) ? resultado.estatus : 'dudosa',
    confianza: Math.max(0, Math.min(100, Math.round(Number(resultado.confianza) || 0))),
    motivo: String(resultado.motivo || '').slice(0, 200),
    pasos: (Array.isArray(resultado.pasos) ? resultado.pasos : []).slice(0, 4)
      .filter((p) => p?.texto)
      .map((p) => ({ texto: String(p.texto).slice(0, 60), pictograma: String(p.pictograma || '').slice(0, 40), emoji: String(p.emoji || '').slice(0, 8) })),
    fuente: 'gemini',
  }
}
// ---------- Paso a paso sin foto (al tocar un reto en la pantalla de app dormida) ----------
const esquemaPasos = {
  type: 'OBJECT',
  properties: { pasos: esquema.properties.pasos },
  required: ['pasos'],
}

function instruccionesPasos(nombre, evidenciaEsperada) {
  return [
    'Eres el asistente de Aster, una app que ayuda a niños pequeños (incluidos niños con discapacidad) a cumplir sus retos diarios.',
    `Reto: "${nombre}". Al terminar, el niño toma una foto donde debe verse: "${evidenciaEsperada}".`,
    'Escribe "pasos": de 3 a 4 pasos, en orden, que le enseñen al niño a hacer este reto. El último paso es tomar la foto.',
    '- Cada paso: máximo 5 palabras, en español de México, empieza con un verbo y le habla de "tú" (por ejemplo "Estira la cobija").',
    '- Solo palabras de todos los días que un niño de 6 años entiende. Nada de palabras difíciles.',
    '- "pictograma": UNA sola palabra para buscar el dibujo en ARASAAC: el objeto principal del paso (cuaderno, lápiz, almohada,',
    '  cepillo de dientes, foto) o una acción muy común (comer, dormir). Nunca frases. Si la palabra sola se puede confundir,',
    '  usa el nombre completo del objeto ("pasta de dientes", no "pasta"). Solo en este campo usa el',
    '  vocabulario de España si es distinto (manta en lugar de cobija); el texto del paso sigue en español de México.',
    '- "emoji": un solo emoji que se parezca al paso.',
  ].join('\n')
}

export async function pasosConGemini({ nombre, evidenciaEsperada }) {
  const { clave, modelo } = config()
  const respuesta = await fetch(`${URL_API}/${modelo}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: instruccionesPasos(nombre, evidenciaEsperada) }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: esquemaPasos, temperature: 0.3 },
    }),
    signal: AbortSignal.timeout(20000),
  })
  if (!respuesta.ok) {
    const error = new Error(`Gemini respondió ${respuesta.status}`)
    error.estado = respuesta.status
    error.detalle = (await respuesta.text()).slice(0, 300)
    throw error
  }
  const cuerpo = await respuesta.json()
  const texto = cuerpo.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? '').join('') ?? ''
  const resultado = JSON.parse(texto)
  return (Array.isArray(resultado.pasos) ? resultado.pasos : []).slice(0, 4)
    .filter((p) => p?.texto)
    .map((p) => ({ texto: String(p.texto).slice(0, 60), pictograma: String(p.pictograma || '').slice(0, 40), emoji: String(p.emoji || '').slice(0, 8) }))
}
