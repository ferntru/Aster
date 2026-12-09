import { useEffect } from 'react'
import { hablar, detener } from '../utils/voz'

// Qué se puede leer: lo más cercano que se tocó (un botón, una tarjeta, un título, un párrafo…)
const LEIBLE = 'button, a, article, h1, h2, h3, p, small, [data-leer], .globo, .chip-estrellas'
const MOVIMIENTO_MAX = 12 // px: si el dedo se mueve más, es un deslizamiento y no una presión

// Junta lo que dice un elemento: usa su aria-label si lo tiene y si no, sus textos en orden
export function textoLegible(el) {
  const etiqueta = el.getAttribute?.('aria-label')
  if (etiqueta) return etiqueta
  const partes = []
  const recorrer = (nodo) => {
    if (nodo.nodeType === 3) {
      const texto = nodo.textContent.trim()
      if (texto) partes.push(texto)
    } else if (nodo.nodeType === 1 && nodo.getAttribute('aria-hidden') !== 'true') {
      const etiquetaHija = nodo.getAttribute('aria-label')
      if (etiquetaHija) partes.push(etiquetaHija)
      else nodo.childNodes.forEach(recorrer)
    }
  }
  el.childNodes.forEach(recorrer)
  return partes.join('. ')
}

// Al mantener presionado un elemento (por defecto 3 segundos) se lee en voz alta.
// Se escucha en todo lo que haya dentro del contenedor, incluidos los modales.
export function useLecturaPorPresion(ref, { activo = true, milisegundos = 3000 } = {}) {
  useEffect(() => {
    const raiz = ref.current
    if (!raiz || !activo) return undefined

    let temporizador = null
    let objetivo = null
    let inicio = null
    let leido = false
    let bloquearClic = 0

    const cancelar = () => {
      clearTimeout(temporizador)
      temporizador = null
      objetivo?.classList.remove('presionando')
      objetivo = null
    }

    const alPresionar = (e) => {
      detener()
      cancelar()
      const el = e.target.closest?.(LEIBLE)
      if (!el || !raiz.contains(el)) return
      objetivo = el
      inicio = { x: e.clientX, y: e.clientY }
      el.classList.add('presionando')
      temporizador = setTimeout(() => {
        const texto = textoLegible(el)
        el.classList.remove('presionando')
        el.classList.add('leyendo')
        setTimeout(() => el.classList.remove('leyendo'), 1500)
        leido = true
        bloquearClic = Date.now() + 600 // al soltar no debe contar como toque
        objetivo = null
        hablar(texto)
      }, milisegundos)
    }

    const alMover = (e) => {
      if (!inicio) return
      if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > MOVIMIENTO_MAX) cancelar()
    }
    const alSoltar = () => {
      cancelar()
      inicio = null
    }
    const alHacerClic = (e) => {
      if (leido && Date.now() < bloquearClic) {
        e.preventDefault()
        e.stopPropagation()
      }
      leido = false
    }
    const sinMenu = (e) => e.preventDefault() // evita el menú de "copiar" al mantener presionado

    raiz.addEventListener('pointerdown', alPresionar)
    raiz.addEventListener('pointermove', alMover)
    raiz.addEventListener('pointerup', alSoltar)
    raiz.addEventListener('pointercancel', alSoltar)
    raiz.addEventListener('click', alHacerClic, true)
    raiz.addEventListener('contextmenu', sinMenu)
    return () => {
      cancelar()
      detener()
      raiz.removeEventListener('pointerdown', alPresionar)
      raiz.removeEventListener('pointermove', alMover)
      raiz.removeEventListener('pointerup', alSoltar)
      raiz.removeEventListener('pointercancel', alSoltar)
      raiz.removeEventListener('click', alHacerClic, true)
      raiz.removeEventListener('contextmenu', sinMenu)
    }
  }, [ref, activo, milisegundos])
}