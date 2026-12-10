import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Camera, Volume2 } from 'lucide-react'
import { textosNino } from '../data/textosNino.js'
import { urlPictograma } from '../utils/ia'
import { hablar, hayVoz } from '../utils/voz'

const t = textosNino.evidencia

// Dibujo del paso: pictograma de ARASAAC o, si no hay, un emoji
function Dibujo({ paso }) {
  const [fallo, setFallo] = useState(false)
  if (paso.pictograma && !fallo) {
    return <img src={urlPictograma(paso.pictograma)} alt="" onError={() => setFallo(true)} draggable="false" />
  }
  return <span className="pasos__emoji" aria-hidden="true">{paso.emoji || '⭐'}</span>
}

// Ayuda para hacer el reto, UN paso a la vez: un dibujo grande, una frase corta y
// "Siguiente". Cada paso se lee en voz alta al mostrarse. En el último paso el botón
// lleva a tomar otra foto (si se pasa alTerminar).
export default function PasosAyuda({ pasos, titulo = t.hazloAsi, compacto = false, alTerminar, textoTerminar = t.tomarOtra }) {
  const [actual, setActual] = useState(0)

  // Al aparecer, leer el primer paso (en la versión chica no, para no interrumpir)
  useEffect(() => {
    if (!compacto && pasos?.length) hablar(`${titulo} ${t.paso(1)}. ${pasos[0].texto}`)
  }, [compacto, pasos, titulo])

  if (!pasos?.length) return null

  const paso = pasos[actual]
  const ultimo = actual === pasos.length - 1
  const decir = (i) => hablar(`${t.paso(i + 1)}. ${pasos[i].texto}`)
  const ir = (i) => {
    setActual(i)
    decir(i)
  }

  return (
    <section className={'pasos' + (compacto ? ' pasos--compacto' : '')} aria-label={titulo}>
      <header className="pasos__cabecera">
        <h3>{titulo}</h3>
        <span className="pasos__cuenta">{t.pasoDe(actual + 1, pasos.length)}</span>
      </header>

      <article key={actual} className="pasos__paso" aria-live="polite" aria-label={`${t.paso(actual + 1)}. ${paso.texto}`}>
        <span className="pasos__dibujo"><Dibujo paso={paso} /></span>
        <p>{paso.texto}</p>
        {hayVoz() && (
          <button type="button" className="boton-icono pasos__oir" onClick={() => decir(actual)} aria-label={t.escuchar}>
            <Volume2 size={22} />
          </button>
        )}
      </article>

      <div className="pasos__puntos" aria-hidden="true">
        {pasos.map((_, i) => <span key={i} className={i === actual ? 'activo' : i < actual ? 'hecho' : ''} />)}
      </div>

      <div className="pasos__botones">
        {actual > 0 && (
          <button type="button" className="boton boton--fantasma" onClick={() => ir(actual - 1)} aria-label={t.atras}>
            <ArrowLeft size={22} />
          </button>
        )}
        {!ultimo && (
          <button type="button" className="boton" onClick={() => ir(actual + 1)} aria-label={t.siguiente}>
            <span className="solo-texto">{t.siguiente}</span> <ArrowRight size={22} />
          </button>
        )}
        {ultimo && alTerminar && (
          <button type="button" className="boton" onClick={alTerminar} aria-label={textoTerminar}>
            <Camera size={22} /> <span className="solo-texto">{textoTerminar}</span>
          </button>
        )}
      </div>

      {!compacto && paso.pictograma && <p className="pasos__credito">{t.creditoPictogramas}</p>}
    </section>
  )
}
