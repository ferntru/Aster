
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
  },
  required: ['estatus', 'confianza', 'motivo'],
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
    fuente: 'gemini',
  }
}