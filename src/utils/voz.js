// Leer en voz alta. En el teléfono usa la voz de Android (plugin de Capacitor, porque la voz
// del navegador puede fallar dentro de la app); en el navegador usa speechSynthesis.
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { esAppNativa } from './nativo'

const IDIOMA = 'es-MX'
const VELOCIDAD = 0.85 // un poco más lento para que sea fácil de seguir

export const hayVoz = () => esAppNativa() || (typeof window !== 'undefined' && 'speechSynthesis' in window)

// Evita leer lo mismo dos veces: si llegan dos pedidos juntos (por ejemplo, React en modo
// desarrollo monta las pantallas dos veces), solo habla el último y se ignora el repetido.
let turno = 0
let ultimo = { texto: '', cuando: 0 }

export async function hablar(texto) {
  const limpio = texto.replace(/\s+/g, ' ').trim()
  if (!limpio) return
  const ahora = Date.now()
  if (limpio === ultimo.texto && ahora - ultimo.cuando < 1500) return
  ultimo = { texto: limpio, cuando: ahora }
  const miTurno = ++turno
  await detener()
  if (miTurno !== turno) return // mientras se detenía la voz llegó otro pedido: ese gana
  try {
    if (esAppNativa()) {
      await TextToSpeech.speak({ text: limpio, lang: IDIOMA, rate: VELOCIDAD, pitch: 1.1, volume: 1, category: 'ambient' })
    } else if ('speechSynthesis' in window) {
      const voz = new SpeechSynthesisUtterance(limpio)
      voz.lang = IDIOMA
      voz.rate = VELOCIDAD
      window.speechSynthesis.speak(voz)
    }
  } catch {
    // si el teléfono no tiene voz en español, simplemente no se escucha nada
  }
}

export async function detener() {
  try {
    if (esAppNativa()) await TextToSpeech.stop()
    else if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  } catch {
    // nada que detener
  }
}